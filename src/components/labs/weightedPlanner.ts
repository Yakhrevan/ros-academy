export const PLANNER_WIDTH = 7;
export const PLANNER_HEIGHT = 5;
export const START = 14;
export const GOAL = 20;

export type Algorithm = 'Dijkstra' | 'A*';
export type Grid = readonly string[];

export const PLANNER_MAPS = {
  warehouse: ['.......', '.......', '.55555.', '.......', '.......'],
  unknownGate: ['...#...', '...#...', '...?...', '...#...', '...#...'],
} satisfies Record<string, Grid>;

export function stepCost(tile: string, allowUnknown: boolean): number {
  if (tile === '.') return 1;
  if (tile === '5') return 5;
  if (tile === '?' && allowUnknown) return 3;
  return Infinity;
}

export function compareRoute(grid: Grid, algorithm: Algorithm, allowUnknown: boolean): { cost: number | null; route: number[]; expanded: Set<number> } {
  const width = PLANNER_WIDTH;
  const size = width * PLANNER_HEIGHT;
  const costs = grid.join('').split('').map((tile) => stepCost(tile, allowUnknown));
  const minimum = Math.min(...costs);
  const distance = Array<number>(size).fill(Infinity);
  const parent = Array<number>(size).fill(-1);
  const settled = new Set<number>();
  const open = new Set<number>([START]);
  const heuristic = (i: number) => algorithm === 'A*'
    ? minimum * (Math.abs(i % width - GOAL % width) + Math.abs(Math.floor(i / width) - Math.floor(GOAL / width)))
    : 0;
  distance[START] = 0;
  while (open.size) {
    const current = [...open].sort((a, b) => (distance[a] + heuristic(a)) - (distance[b] + heuristic(b)) || a - b)[0];
    open.delete(current);
    settled.add(current);
    if (current === GOAL) {
      const route = [GOAL];
      while (route[route.length - 1] !== START) route.push(parent[route[route.length - 1]]);
      return { cost: distance[GOAL], route: route.reverse(), expanded: settled };
    }
    const x = current % width;
    const y = Math.floor(current / width);
    const neighbors = [[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]];
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || nx >= width || ny < 0 || ny >= PLANNER_HEIGHT) continue;
      const next = ny * width + nx;
      if (settled.has(next)) continue;
      const trial = distance[current] + costs[next];
      if (trial >= distance[next]) continue;
      distance[next] = trial;
      parent[next] = current;
      open.add(next);
    }
  }
  return { cost: null, route: [], expanded: settled };
}
