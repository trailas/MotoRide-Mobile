import { Feature, LineString } from "geojson";

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN!;

export type RouteManeuver = {
  atMeters: number;
  instruction?: string;
  type?: string;
  modifier?: string;
};


export async function fetchRoute(
  from: [number, number],
  to: [number, number]
): Promise<{
  geometry: Feature<LineString>;
  maneuvers: RouteManeuver[];
}> {
  const url =
    `https://api.mapbox.com/directions/v5/mapbox/driving/` +
    `${from[0]},${from[1]};${to[0]},${to[1]}` +
    `?geometries=geojson&overview=full&steps=true&access_token=${MAPBOX_TOKEN}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch route");
  }

  const data = await res.json();

  const route = data.routes[0];

  const geometry: Feature<LineString> = {
    type: "Feature",
    geometry: route.geometry,
    properties: {},
  };

  const maneuvers: RouteManeuver[] = [];

  let cumulativeMeters = 0;

  for (const leg of route.legs ?? []) {
    for (const step of leg.steps ?? []) {
      if (step.maneuver) {
        maneuvers.push({
          atMeters: cumulativeMeters,
          instruction: step.maneuver.instruction,
          type: step.maneuver.type,
          modifier: step.maneuver.modifier,
        });
      }

      cumulativeMeters += step.distance ?? 0;
    }
  }

  return {
    geometry,
    maneuvers,
  };
}
