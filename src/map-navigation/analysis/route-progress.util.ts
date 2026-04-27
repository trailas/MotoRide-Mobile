import { Feature, LineString, Position } from "geojson";

/**
 * Returns distance (meters) from route start to the closest point
 * on the route polyline.
 */
export function distanceAlongRoute(
  route: Feature<LineString>,
  point: [number, number]
): number {
  const coords = route.geometry.coordinates;
  if (coords.length < 2) return 0;

  let minDistSq = Infinity;
  let bestDistance = 0;

  let traveled = 0;

  for (let i = 0; i < coords.length - 1; i++) {
    const a = toXY(coords[i]);
    const b = toXY(coords[i + 1]);

    const proj = projectPointOnSegment(point, a, b);
    const dx = proj.x - point[0];
    const dy = proj.y - point[1];
    const distSq = dx * dx + dy * dy;

    const segmentLength = segmentMeters(a, b);

    if (distSq < minDistSq) {
      minDistSq = distSq;
      bestDistance = traveled + proj.t * segmentLength;
    }

    traveled += segmentLength;
  }

  return bestDistance;
}

/* ================= INTERNAL ================= */

function toXY(p: Position): [number, number] {
  return [p[0], p[1]];
}

function segmentMeters(a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return Math.hypot(dx, dy) * 111_000;
}

function projectPointOnSegment(
  p: [number, number],
  a: [number, number],
  b: [number, number]
) {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];

  const apx = p[0] - a[0];
  const apy = p[1] - a[1];

  const abLenSq = abx * abx + aby * aby;
  const t =
    abLenSq === 0 ? 0 : clamp((apx * abx + apy * aby) / abLenSq, 0, 1);

  return {
    x: a[0] + t * abx,
    y: a[1] + t * aby,
    t,
  };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
