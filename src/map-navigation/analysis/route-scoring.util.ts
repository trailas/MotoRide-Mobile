import { RouteSegment } from "./route-segmentation.util";

export type RouteMetrics = {
  distance: number;
  duration: number;
  enjoymentScore: number;
  difficultyAvg: number;
  exposureAvg: number;
  highwayRatio: number;
  speedRiskAvg: number;
};

export function computeRouteMetrics(input: {
  distance: number;
  duration: number;
  analysis: {
    twistiness?: number;
    sharpCurveRatio?: number;
    curveRatio?: number;
  };
  segments: RouteSegment[];
  highwayRatio?: number;
}): RouteMetrics {
  const { distance, duration, analysis, segments } = input;

  let difficultySum = 0;
  let exposureSum = 0;
  let speedRiskSum = 0;

  for (const seg of segments) {
    // difficulty
    difficultySum +=
      seg.difficulty === "hard"
        ? 1
        : seg.difficulty === "medium"
        ? 0.5
        : 0;

    // exposure
    exposureSum += seg.metrics.exposure ?? 0;

    // speed risk
    speedRiskSum += seg.metrics.speedRisk ?? 0;
  }

  const count = segments.length || 1;

  const difficultyAvg = difficultySum / count;
  const exposureAvg = exposureSum / count;
  const speedRiskAvg = speedRiskSum / count;

  const enjoymentScore = clamp01(
    segments.length > 0
      ? average(segments.map(s => s.metrics.twistiness))
      : (analysis.twistiness ?? 0) * 1.2
  );

  return {
    distance,
    duration,
    enjoymentScore,
    difficultyAvg,
    exposureAvg,
    highwayRatio: input.highwayRatio ?? 0,
    speedRiskAvg,
  };
}

/* ================= UTILS ================= */

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function average(values: number[]) {
  if (!values.length) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}
