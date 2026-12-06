import { describe, expect, it } from 'vitest';
import { assessSweep, firstContact } from './sweptCollision';
import type { Box } from './sweptCollision';

const box: Box = { min: [-0.5, -0.5], max: [0.5, 0.5] };
describe('swept square footprint', () => {
  it('catches an intervening obstacle even when both endpoints are clear', () => {
    const r = assessSweep([-2, 0], [2, 0], 0.3, [box]);
    expect(r.endpointContact).toBe(false);
    expect(r.first).toBeCloseTo(0.3);
  });
  it('includes exact tangency but excludes a nearby clear path', () => {
    expect(assessSweep([-2, 1], [2, 1], 0.5, [box]).first).toBe(0.25);
    expect(assessSweep([-2, 1.001], [2, 1.001], 0.5, [box]).first).toBeNull();
  });
  it('clips to the finite segment, not its infinite extension', () => {
    expect(firstContact([-2, 0], [-1, 0], box)).toBeNull();
    expect(firstContact([2, 0], [3, 0], box)).toBeNull();
  });
  it('handles reverse/adjoining and zero-length segments', () => {
    expect(firstContact([2, 0], [0.5, 0], box)).toBe(1);
    expect(firstContact([0, 0], [0, 0], box)).toBe(0);
    expect(firstContact([0, 1], [0, 1], box)).toBeNull();
  });
  it('handles diagonal corner contact and selects the earliest obstacle', () => {
    expect(firstContact([-1, 0], [0, 1], box)).toBe(0.5);
    expect(assessSweep([-3, 0], [3, 0], 0, [box, { min: [-2, -1], max: [-1, 1] }]).first).toBeCloseTo(1 / 6);
  });
  it('leaves an obstacle-free scene clear', () => {
    expect(assessSweep([-2, 0], [2, 0], 0.8, [])).toEqual({ endpointContact: false, first: null });
  });
});
