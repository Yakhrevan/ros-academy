export type Rectangle = Readonly<{ minX: number; maxX: number; minY: number; maxY: number }>;

export const LIDAR_SCENES = {
  aisle: [{ minX: 3, maxX: 4, minY: -1, maxY: 1 }, { minX: -3, maxX: 2, minY: 2, maxY: 3 }],
  occlusion: [{ minX: 2, maxX: 2.5, minY: -0.6, maxY: 0.6 }, { minX: 4, maxX: 4.5, minY: -1.8, maxY: 1.8 }],
  clear: [],
} satisfies Record<string, readonly Rectangle[]>;

// A unit ray from (0, 0) clips to each of the rectangle's two slabs.
// A closed interval preserves tangency and a hit exactly at maximum range.
export function firstReturn(angle: number, maxRange: number, rectangles: readonly Rectangle[]): number | null {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let nearest: number | null = null;

  for (const rectangle of rectangles) {
    let lower = 0;
    let upper = maxRange;
    for (const [d, min, max] of [[dx, rectangle.minX, rectangle.maxX], [dy, rectangle.minY, rectangle.maxY]]) {
      if (Math.abs(d) < 1e-12) {
        if (min > 0 || max < 0) { upper = -1; break; }
      } else {
        const a = min / d;
        const b = max / d;
        lower = Math.max(lower, Math.min(a, b));
        upper = Math.min(upper, Math.max(a, b));
      }
    }
    if (lower <= upper && (nearest === null || lower < nearest)) nearest = lower;
  }
  return nearest;
}

export function simulateScan(headingDeg: number, maxRange: number, rectangles: readonly Rectangle[]) {
  return Array.from({ length: 13 }, (_, i) => {
    const bearing = -90 + i * 15;
    const worldAngle = (headingDeg + bearing) * Math.PI / 180;
    const range = firstReturn(worldAngle, maxRange, rectangles);
    const displayRange = range ?? maxRange;
    return { bearing, range, x: displayRange * Math.cos(worldAngle), y: displayRange * Math.sin(worldAngle) };
  });
}
