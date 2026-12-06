import { describe, expect, it } from 'vitest';
import { compareRoute, GOAL, PLANNER_MAPS, PLANNER_WIDTH, START, stepCost } from './weightedPlanner';
import type { Algorithm } from './weightedPlanner';

describe.each<Algorithm>(['Dijkstra', 'A*'])('%s on weighted maps', (algorithm) => {
  it('prefers a longer cheap route over the rough direct route', () => {
    const r = compareRoute(PLANNER_MAPS.warehouse, algorithm, false);
    expect(r.cost).toBe(8);
    expect(r.route).toHaveLength(9);
    expect(r.route[0]).toBe(START);
    expect(r.route[r.route.length-1]).toBe(GOAL);
    for (let j = 1; j < r.route.length; j++) {
      const a = r.route[j-1], b = r.route[j];
      expect(Math.abs(a % PLANNER_WIDTH - b % PLANNER_WIDTH) + Math.abs(Math.floor(a / PLANNER_WIDTH) - Math.floor(b / PLANNER_WIDTH))).toBe(1);
    }
  });

  it('does not route through blocked unknown space', () => {
    const r = compareRoute(PLANNER_MAPS.unknownGate, algorithm, false);
    expect(r.cost).toBeNull();
    expect(r.route).toEqual([]);
    expect(r.expanded.has(GOAL)).toBe(false);
  });

  it('counts the opt-in unknown penalty precisely', () => {
    const r = compareRoute(PLANNER_MAPS.unknownGate, algorithm, true);
    expect(r.route).toEqual([14, 15, 16, 17, 18, 19, 20]);
    expect(r.route.slice(1).reduce((sum, i) => sum + stepCost(PLANNER_MAPS.unknownGate.join('')[i], true), 0)).toBe(r.cost);
    expect(r.cost).toBe(8);
  });
});

it('finds equal cost with fewer A* expansions on the default scenario', () => {
  const d = compareRoute(PLANNER_MAPS.warehouse, 'Dijkstra', false);
  const a = compareRoute(PLANNER_MAPS.warehouse, 'A*', false);
  expect(a.cost).toBe(d.cost);
  expect(a.expanded.size).toBeLessThan(d.expanded.size);
  expect(compareRoute(PLANNER_MAPS.warehouse, 'A*', false)).toEqual(a);
});
