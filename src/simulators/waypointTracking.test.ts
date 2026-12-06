import { describe, expect, it } from 'vitest';
import { routePresets, trackWaypoints, trackingSteps, waypointTolerance } from './waypointTracking';

describe('simulated waypoint tracking', () => {
  for (const [name, route] of Object.entries(routePresets)) {
    it('completes ' + name + ' in order with bounded wheel commands and stops', () => {
      const result = trackWaypoints(route, Math.PI / 2);
      expect(result.completed).toBe(true);
      expect(result.accepted).toBe(route.length);
      expect(result.samples.length).toBeLessThanOrEqual(trackingSteps + 1);
      for (const [i, sample] of result.samples.entries()) {
        expect(Math.abs(sample.left)).toBeLessThanOrEqual(12);
        expect(Math.abs(sample.right)).toBeLessThanOrEqual(12);
        if (i > 0) expect(sample.accepted).toBeGreaterThanOrEqual(result.samples[i - 1].accepted);
      }
      const goal = route[route.length - 1];
      expect(Math.hypot(result.final.x - goal.x, result.final.y - goal.y)).toBeLessThanOrEqual(waypointTolerance);
      expect(result.final.left).toBe(0);
      expect(result.final.right).toBe(0);
    });
  }
  it('produces zero lateral and heading error for a straight aligned aisle', () => {
    const result = trackWaypoints(routePresets.aisle);
    expect(result.maxCrossTrack).toBe(0);
    expect(result.maxHeadingError).toBe(0);
    expect(result).toEqual(trackWaypoints(routePresets.aisle));
  });
  it('times out without falsely reporting completion on a long route', () => {
    const result = trackWaypoints([{x:5,y:5},{x:-5,y:-5}]);
    expect(result.completed).toBe(false);
    expect(result.accepted).toBe(1);
    expect(result.final.time).toBe(40);
    expect(result.final.left).toBe(0);
  });
  it('accepts a waypoint at spawn and rejects out-of-bounds routes', () => {
    expect(trackWaypoints([{x:0,y:0}]).final.time).toBe(0);
    expect(() => trackWaypoints([])).toThrow(RangeError);
    expect(() => trackWaypoints([{x:Infinity,y:0}])).toThrow(RangeError);
    expect(() => trackWaypoints(routePresets.aisle, 10)).toThrow(RangeError);
  });
});
