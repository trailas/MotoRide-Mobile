export const HIGHWAY_CURVATURE_IGNORE = 0.0015;
export const HIGHWAY_OVERSPEED_SCALE = 0.4;

export function expectedCurveSpeedKph(curvature: number): number {
  const k = clamp(curvature, 0, 0.02);

  const v = 90 * Math.exp(-120 * k) + 30;

  return clamp(v, 15, 130);
}

export const RideBehaviorProfiles = {
  beginner: { tolerance: 0.00, sensitivity: 6.0 },
  touring: { tolerance: 0.05, sensitivity: 4.0 },
  scenic: { tolerance: 0.08, sensitivity: 3.0 },
  sport: { tolerance: 0.12, sensitivity: 2.5 },
} as const;

export type RideBehaviorStyle = keyof typeof RideBehaviorProfiles;

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}
