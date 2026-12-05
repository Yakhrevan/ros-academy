import { describe, expect, it } from 'vitest';
import { simulateDifferentialDrive } from './differentialDrive';

describe('ideal differential drive', () => {
  it('travels straight with equal wheel speeds', () => {
    expect(simulateDifferentialDrive({ left: 4, right: 4, duration: 5 }).pose)
      .toEqual({ x: 1, y: 0, heading: 0 });
  });
  it('reverses with negative wheel speeds', () => {
    expect(simulateDifferentialDrive({ left: -4, right: -4, duration: 5 }).pose.x).toBeCloseTo(-1);
  });
  it('rotates in place without translating', () => {
    const { pose } = simulateDifferentialDrive({ left: -3, right: 3, duration: 1 });
    expect(pose.x).toBeCloseTo(0);
    expect(pose.y).toBeCloseTo(0);
    expect(pose.heading).toBeCloseTo(1);
  });
  it('integrates a constant-curvature quarter turn', () => {
    const { pose, samples } = simulateDifferentialDrive({ left: 0, right: 6, duration: Math.PI / 2 });
    expect(pose.x).toBeCloseTo(0.15);
    expect(pose.y).toBeCloseTo(0.15);
    expect(pose.heading).toBeCloseTo(Math.PI / 2);
    expect(samples).toHaveLength(41);
  });
  it('starts at the origin and handles near-straight motion without cancellation', () => {
    const { pose, samples } = simulateDifferentialDrive({ left: 4, right: 4 + 1e-10, duration: 5 });
    expect(samples[0]).toEqual({ x: 0, y: 0, heading: 0 });
    expect(pose.x).toBeCloseTo(1);
    expect(pose.y).toBeCloseTo(0);
  });
  it('rejects invalid and unbounded inputs', () => {
    for (const [left, right, duration] of [[NaN, 1, 1], [1, Infinity, 1], [13, 1, 1], [1, 1, -1], [1, 1, 11]]) {
      expect(() => simulateDifferentialDrive({ left, right, duration })).toThrow(RangeError);
    }
  });
});
