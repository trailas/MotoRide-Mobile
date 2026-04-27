import { Feature, LineString } from "geojson";
import { RideStyle, RideStyleProfiles } from "./ride-styles";

/* ================= TYPES ================= */

export type RouteSegment = {
  geometry: Feature<LineString>;
  startMeters: number;
  endMeters: number;
  metrics: {
    straightRatio: number;
    curveRatio: number;
    sharpCurveRatio: number;
    twistiness: number;
    speedConsistency: number;
    exposure: number;
    curvature: number;
    isHighway?: boolean;
    avgSpeedKph: number;
    radiusMeters?: number;
    expectedSpeedKph?: number;
    visibilityRisk?: number;
    minGrade?: number;
    speedRisk?: number;
  };
  difficulty: "easy" | "medium" | "hard";
};

/* ================= MAIN ================= */

export function segmentRoute(
  route: Feature<LineString>,
  style: RideStyle,
  speedProfile: number[] = [],
  segmentLengthMeters = 200,
  highwayMask: boolean[] = []
): RouteSegment[] {
  const coords = route.geometry.coordinates;
  if (coords.length < 2) return [];

  /* ---------- SCALE FOR LONG ROUTES ---------- */

  if (coords.length > 20_000) {
    segmentLengthMeters = 600; // 1km segments for long routes
  }

  /* ---------- CUMULATIVE DISTANCE (ONCE) ---------- */

  const cumulative: number[] = [0];
  for (let i = 1; i < coords.length; i++) {
    const dx = coords[i][0] - coords[i - 1][0];
    const dy = coords[i][1] - coords[i - 1][1];
    cumulative[i] = cumulative[i - 1] + Math.hypot(dx, dy) * 111_000;
  }

  const totalMeters = cumulative[cumulative.length - 1];
  const segments: RouteSegment[] = [];

  let startIdx = 0;

  /* ---------- SEGMENT LOOP (O(n)) ---------- */

  for (let startM = 0; startM < totalMeters; startM += segmentLengthMeters) {
    const endM = Math.min(startM + segmentLengthMeters, totalMeters);

    while (startIdx < cumulative.length && cumulative[startIdx] < startM) {
      startIdx++;
    }

    let endIdx = startIdx;
    while (endIdx < cumulative.length && cumulative[endIdx] < endM) {
      endIdx++;
    }

    if (endIdx - startIdx < 1) continue;

    const sliceCoords = coords.slice(startIdx, endIdx + 1).map((c): [number, number] => [c[0], c[1]]);


    const segment: Feature<LineString> = {
      type: "Feature",
      geometry: { type: "LineString", coordinates: sliceCoords },
      properties: {},
    };

    const speedSlice =
      speedProfile.length === coords.length
        ? speedProfile.slice(startIdx, endIdx + 1)
        : [];

    const metrics = analyzeSegment(
      sliceCoords,
      speedSlice,
      endM - startM
    );

    const difficulty = classifyDifficulty(metrics, style);

    segments.push({
      geometry: segment,
      startMeters: startM,
      endMeters: endM,
      metrics,
      difficulty,
    });
  }

  return segments;
}

/* ================= ANALYSIS ================= */

function analyzeSegment(
  coords: [number, number][],
  speedSlice: number[],
  segmentLengthMeters: number
): RouteSegment["metrics"] {
  const avgSpeedKph = average(speedSlice) * 3.6;

  if (coords.length < 3) {
    return {
      straightRatio: 1,
      curveRatio: 0,
      sharpCurveRatio: 0,
      twistiness: 0,
      speedConsistency: 1,
      exposure: 0,
      curvature: 0,
      avgSpeedKph,
    };
  }

  let curves = 0;
  let sharpCurves = 0;
  let deltaSum = 0;
  let deltaSqSum = 0;

  for (let i = 1; i < coords.length - 1; i++) {
    const ax = coords[i][0] - coords[i - 1][0];
    const ay = coords[i][1] - coords[i - 1][1];
    const bx = coords[i + 1][0] - coords[i][0];
    const by = coords[i + 1][1] - coords[i][1];

    const magA = Math.hypot(ax, ay);
    const magB = Math.hypot(bx, by);
    if (!magA || !magB) continue;

    const dot = ax * bx + ay * by;
    const angle =
      Math.acos(Math.min(1, dot / (magA * magB))) * 57.2958;

    deltaSum += angle;
    deltaSqSum += angle * angle;

    if (angle > 15) curves++;
    if (angle > 45) sharpCurves++;
  }

  const total = Math.max(1, coords.length - 2);
  const straightRatio = 1 - curves / total;
  const curveRatio = curves / total;
  const sharpCurveRatio = sharpCurves / total;

  const avgDelta = deltaSum / total;
  const variance = deltaSqSum / total - avgDelta * avgDelta;

  const speedConsistency = 1 - Math.min(Math.max(variance / 400, 0), 1);
  const exposure = (1 - straightRatio) * 0.6 + (1 - speedConsistency) * 0.4;

  const rawTwistiness =
    ((curves + sharpCurves * 2) / total) *
    (1 - speedConsistency * 0.4);

  const twistiness = rawTwistiness < 0.12 ? 0 : rawTwistiness;

  const curvature = avgDelta / Math.max(1, segmentLengthMeters);

  return {
    straightRatio,
    curveRatio,
    sharpCurveRatio,
    twistiness,
    speedConsistency,
    exposure,
    curvature,
    avgSpeedKph,
  };
}

/* ================= DIFFICULTY ================= */

function classifyDifficulty(
  metrics: RouteSegment["metrics"],
  style: RideStyle
): "easy" | "medium" | "hard" {
  const profile = RideStyleProfiles[style];

  let score = metrics.twistiness;

  // 🔹 Global sustained curvature pressure (applies to everyone)
  if (metrics.curvature > 0.012) {
    score += 0.08;
  }
  if (metrics.curvature > 0.025) {
    score += 0.18;
  }
  if (metrics.curvature > 0.045) {
    score += 0.35;
  }

  if (style === "beginner") {
    score *= 1.4;
  } else if (style === "touring") {
    score *= 1.15;
  } else if (style === "sport") {
    score *= 1.0;
  } else if (style === "scenic") {
    score *= 1.25;
  }

  if (score < profile.easy) return "easy";
  if (score < profile.medium) return "medium";
  return "hard";
}


/* ================= UTILS ================= */

function average(values: number[]): number {
  if (!values.length) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}
