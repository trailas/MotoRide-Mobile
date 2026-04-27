import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Mapbox from "@rnmapbox/maps";
import * as Location from "expo-location";
import * as Speech from "expo-speech";
import { Feature, LineString } from "geojson";
import { RouteManeuver } from "../services/directions";

import { fetchRoute } from "../services/directions";
import {
  segmentRoute,
  RouteSegment,
} from "../analysis/route-segmentation.util";
import { RideStyle } from "../analysis/ride-styles";
import {
  expectedCurveSpeedKph,
  RideBehaviorProfiles,
} from "../analysis/curve-speed.util";


/* ================= CONSTANTS ================= */

const ALERT_DISTANCE: Record<RideStyle, number> = {
  beginner: 300,
  touring: 200,
  sport: 120,
  scenic: 100,
};

type CurveContext = {
  hasCurve: boolean;
  shouldSpeak: boolean;
  reason?: "maneuver" | "city" | "cooldown";
};

type CurveSpeechContext = {
  nearManeuver: boolean;
  inCity: boolean;
  speedLow: boolean;
};

const PREVIEW_STEP_METERS = 20;
const PREVIEW_INTERVAL_MS = 600;

/* ================= TYPES ================= */

type CurveAlert = {
  segmentIndex: number;
  difficulty: "medium" | "hard";
  distanceMeters: number;
  recommendedSpeedKph: number;
};


/* ================= HELPERS ================= */

const POST_MANEUVER_COOLDOWN_METERS = 30;

function computeInManeuverCooldown(
  maneuvers: RouteManeuver[],
  currentMeters: number
): boolean {
  for (const m of maneuvers) {
    if (
      currentMeters >= m.atMeters &&
      currentMeters <= m.atMeters + POST_MANEUVER_COOLDOWN_METERS
    ) {
      return true;
    }
  }
  return false;
}


function difficultyColor(difficulty: "easy" | "medium" | "hard") {
  switch (difficulty) {
    case "easy":
      return "#2ecc71";
    case "medium":
      return "#f1c40f";
    case "hard":
      return "#e74c3c";
  }
}

function detectUpcomingCurve(
  segments: RouteSegment[],
  currentMeters: number,
  style: RideStyle
): CurveAlert | null {
  const lookahead = ALERT_DISTANCE[style];
  const behavior = RideBehaviorProfiles[style];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];

    if (seg.startMeters <= currentMeters) continue;
    if (currentMeters >= seg.startMeters) continue;

    const distanceAhead = seg.startMeters - currentMeters;
    if (distanceAhead > lookahead) break;

    if (seg.difficulty === "medium" || seg.difficulty === "hard") {
      const baseSpeed = expectedCurveSpeedKph(
        seg.metrics.curvature
      );

      const adjustedSpeed =
        baseSpeed * (1 - behavior.tolerance);

      return {
        segmentIndex: i,
        difficulty: seg.difficulty,
        distanceMeters: Math.round(distanceAhead),
        recommendedSpeedKph: Math.round(adjustedSpeed),
      };
    }
  }

  return null;
}


function canSpeakCurveAlert(context: CurveSpeechContext): boolean {
  if (context.nearManeuver) return false;
  if (context.inCity) return false;
  if (context.speedLow) return false;
  return true;
}


function speakCurveAlert(
  difficulty: "medium" | "hard",
  distance: number,
  speed: number,
  style: RideStyle,
  context: CurveSpeechContext
) {
  if (!canSpeakCurveAlert(context)) return;

  let message = "";

  if (difficulty === "hard") {
    message =
      style === "beginner"
        ? `Warning. Sharp curve in ${distance} meters. Recommended speed ${speed} kilometers per hour.`
        : `Sharp curve ahead in ${distance} meters. Recommended speed ${speed} kilometers per hour.`;
  } else {
    message =
      style === "beginner"
        ? `Curve ahead in ${distance} meters. Recommended speed ${speed} kilometers per hour.`
        : `Curve coming up. Recommended speed ${speed} kilometers per hour.`;
  }

  Speech.speak(message, {
    rate: 0.95,
    pitch: 1.0,
    language: "en-US",
  });
}


const MANEUVER_MUTE_AHEAD_METERS = 80;

function distanceToNextManeuver(
  maneuvers: RouteManeuver[],
  currentMeters: number
): number | null {
  for (const m of maneuvers) {
    if (m.atMeters > currentMeters) {
      return m.atMeters - currentMeters;
    }
  }
  return null;
}

function computeNearManeuver(
  maneuvers: RouteManeuver[],
  currentMeters: number
): boolean {
  const d = distanceToNextManeuver(maneuvers, currentMeters);
  return d !== null && d <= MANEUVER_MUTE_AHEAD_METERS;
}


/* ================= COMPONENT ================= */

export default function NavigationPage() {
  /* ================= STATE ================= */

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [route, setRoute] = useState<Feature<LineString> | null>(null);
  const [segments, setSegments] = useState<RouteSegment[]>([]);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number>(0);
  const [cameraCenter, setCameraCenter] =
    useState<[number, number] | null>(null);
  const [curveAlert, setCurveAlert] = useState<CurveAlert | null>(null);
  const spokenSegmentsRef = React.useRef<Set<number>>(new Set());

  const [maneuvers, setManeuvers] = useState<RouteManeuver[]>([]);

  const rideStyle: RideStyle = "beginner";

  /* ================= INITIAL LOAD ================= */

  useEffect(() => {
    (async () => {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setHasPermission(false);
        return;
      }

      setHasPermission(true);

      const from: [number, number] = [-122.5149, 37.6006];
      const to: [number, number] = [-122.4286, 37.4636];

      setCameraCenter(from);

      const { geometry, maneuvers } = await fetchRoute(from, to);

      setRoute(geometry);
      setManeuvers(maneuvers);

      const segs = segmentRoute(geometry, rideStyle);

      setSegments(segs);
      setActiveSegmentIndex(0);
      spokenSegmentsRef.current.clear();
    })();
  }, []);

  /* ================= PREVIEW MODE ================= */

  useEffect(() => {
    if (!route || segments.length === 0) return;

    let meters = 0;
    const totalMeters = segments[segments.length - 1].endMeters;

    const interval = setInterval(() => {
      meters += PREVIEW_STEP_METERS;

      if (meters >= totalMeters) {
        clearInterval(interval);
        return;
      }

      const idx = segments.findIndex(
        (s) => meters >= s.startMeters && meters < s.endMeters
      );

      if (idx !== -1) {
        setActiveSegmentIndex(idx);

        const coords =
          segments[idx].geometry.geometry.coordinates;

        if (coords.length > 0) {
          const [lng, lat] = coords[0];
          setCameraCenter([lng, lat]);
        }
      }

      const alert = detectUpcomingCurve(
        segments,
        meters,
        rideStyle
      );

      const nearManeuver = computeNearManeuver(maneuvers, meters);
      const inManeuverCooldown = computeInManeuverCooldown(maneuvers, meters);


      if (alert) {
        setCurveAlert(alert);

        if (!spokenSegmentsRef.current.has(alert.segmentIndex)) {
          speakCurveAlert(
            alert.difficulty,
            alert.distanceMeters,
            alert.recommendedSpeedKph,
            rideStyle,
            {
              nearManeuver: nearManeuver || inManeuverCooldown,
              inCity: false,
              speedLow: false,
            }
          );

          spokenSegmentsRef.current.add(alert.segmentIndex);
        }
      } else {
        setCurveAlert(null);
      }
    }, PREVIEW_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [route, segments]);

  /* ================= LOADING STATES ================= */

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Initializing…</Text>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Location permission denied</Text>
      </SafeAreaView>
    );
  }

  /* ================= RENDER ================= */

  return (
    <SafeAreaView style={styles.container}>
      <Mapbox.MapView
        style={styles.map}
        styleURL={Mapbox.StyleURL.Dark}
      >
        <Mapbox.LocationPuck visible />

        {cameraCenter && (
          <Mapbox.Camera
            centerCoordinate={cameraCenter}
            zoomLevel={17}
            pitch={45}
            animationMode="flyTo"
            animationDuration={500}
          />
        )}

        {segments.map((seg, idx) => {
          const isActive = idx === activeSegmentIndex;
          const isPast = idx < activeSegmentIndex;

          return (
            <Mapbox.ShapeSource
              key={`seg-${idx}`}
              id={`seg-${idx}`}
              shape={seg.geometry}
            >
              <Mapbox.LineLayer
                id={`seg-line-${idx}`}
                style={{
                  lineColor: difficultyColor(seg.difficulty),
                  lineWidth: isActive ? 10 : 5,
                  lineOpacity: isPast ? 1 : isActive ? 1 : 0.25,
                  lineCap: "round",
                  lineJoin: "round",
                }}
              />
            </Mapbox.ShapeSource>
          );
        })}
      </Mapbox.MapView>

      {curveAlert && (
        <View
          style={[
            styles.alertBox,
            curveAlert.difficulty === "hard"
              ? styles.alertHard
              : styles.alertMedium,
          ]}
        >
          <Text style={styles.alertTitle}>
            {curveAlert.difficulty === "hard"
              ? "Sharp curve ahead"
              : "Curve ahead"}
          </Text>

          <Text style={styles.alertText}>
            In {curveAlert.distanceMeters} m
          </Text>

          <Text style={styles.alertSpeed}>
            Recommended speed {curveAlert.recommendedSpeedKph} km/h
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  map: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  alertBox: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  alertHard: {
    backgroundColor: "#c0392b",
  },
  alertMedium: {
    backgroundColor: "#f39c12",
  },
  alertTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  alertText: {
    color: "#fff",
    fontSize: 14,
    marginTop: 4,
  },
  alertSpeed: {
    color: "#fff",
    fontSize: 15,
    marginTop: 6,
    fontWeight: "600",
  },
});
