export function analyzeRoute(
  coordinates: [number, number][]
) {
  if (coordinates.length < 3) {
    return {
      straightRatio: 1,
      curveRatio: 0,
      sharpCurveRatio: 0,
      twistiness: 0,
    };
  }

  let straight = 0;
  let curve = 0;
  let sharp = 0;

  for (let i = 2; i < coordinates.length; i++) {
    const [x1, y1] = coordinates[i - 2];
    const [x2, y2] = coordinates[i - 1];
    const [x3, y3] = coordinates[i];

    const ax = x2 - x1;
    const ay = y2 - y1;
    const bx = x3 - x2;
    const by = y3 - y2;

    const magA = Math.hypot(ax, ay);
    const magB = Math.hypot(bx, by);
    if (!magA || !magB) continue;

    const dot = ax * bx + ay * by;
    const cos = Math.min(1, Math.max(-1, dot / (magA * magB)));
    const angle = Math.acos(cos) * (180 / Math.PI);

    if (angle > 160) straight++;
    else if (angle > 100) curve++;
    else sharp++;
  }

  const total = straight + curve + sharp || 1;

  return {
    straightRatio: straight / total,
    curveRatio: curve / total,
    sharpCurveRatio: sharp / total,
    twistiness: (curve + sharp * 2) / total,
  };
}
