import { describe, expect, it } from 'vitest';
import { simulateYawGyro } from './yawGyro';

describe('single-axis yaw gyro', () => {
  it('drifts even at rest when the bias is nonzero', () => {
    const r = simulateYawGyro(0, 2, 6);
    expect(r.measuredRate).toBe(2);
    expect(r.last).toEqual({ time: 6, actual: 0, estimate: 12 });
    expect(r.drift).toBe(12);
  });
  it('matches ground truth with no bias', () => {
    expect(simulateYawGyro(30, 0, 8).drift).toBe(0);
  });
  it('preserves signs in reverse and does not wrap large angles', () => {
    const r = simulateYawGyro(-60, -3, 8);
    expect(r.last.actual).toBe(-480);
    expect(r.last.estimate).toBe(-504);
    expect(r.drift).toBe(-24);
  });
  it('handles a partial final sample without overshooting', () => {
    const r = simulateYawGyro(40, -10, 0.2);
    expect(r.frames.map((x) => x.time)).toEqual([0, 0.125, 0.2]);
    expect(r.last.estimate).toBeCloseTo(6);
    expect(r.drift).toBeCloseTo(-2);
  });
  it('does not introduce a turn when both rate and bias are zero', () => {
    expect(simulateYawGyro(0, 0, 1).frames.every((x) => x.estimate === 0 && x.actual === 0)).toBe(true);
  });
});
