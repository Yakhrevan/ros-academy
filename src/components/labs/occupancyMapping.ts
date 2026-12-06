export const MAP_WIDTH = 9;
export const MAP_HEIGHT = 5;
export const MAX_RAY_STEPS = 4;
export type Cell = 'unknown' | 'free' | 'occupied';
export type Viewpoint = 'west' | 'east';
type Point = readonly [number, number];

const viewpoints: Record<Viewpoint, Point> = { west: [1, 2], east: [7, 2] };
const rays: readonly Point[] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const defaultObstacles: readonly Point[] = [[4, 2]];
const index = (x: number, y: number) => y * MAP_WIDTH + x;

export const emptyOccupancy = (): Cell[] => Array<Cell>(MAP_WIDTH * MAP_HEIGHT).fill('unknown');

// The fixed toy world is read by the ideal sensor, not directly by the map.
export function addObservation(previous: readonly Cell[], viewpoint: Viewpoint, obstacles: readonly Point[] = defaultObstacles): Cell[] {
  const next = [...previous];
  const [x0, y0] = viewpoints[viewpoint];
  next[index(x0, y0)] = 'free';
  for (const [dx, dy] of rays) {
    for (let step = 1; step <= MAX_RAY_STEPS; step++) {
      const x = x0 + dx * step;
      const y = y0 + dy * step;
      if (x < 0 || y < 0 || x >= MAP_WIDTH || y >= MAP_HEIGHT) break;
      const hit = obstacles.some(([ox, oy]) => ox === x && oy === y);
      next[index(x, y)] = hit ? 'occupied' : 'free';
      if (hit) break;
    }
  }
  return next;
}
