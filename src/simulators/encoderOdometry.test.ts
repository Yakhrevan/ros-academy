import { describe, expect, it } from 'vitest';
import { simulateEncoderOdometry } from './encoderOdometry';

describe('simulated encoder odometry', () => {
  it('has no error after an exactly measurable straight wheel revolution', () => {
    const result = simulateEncoderOdometry({ left: 4, right: 4, duration: Math.PI / 2 }, 8);
    expect(result.leftTicks).toBe(8);
    expect(result.rightTicks).toBe(8);
    expect(result.pose.x).toBeCloseTo(Math.PI * 0.1);
    expect(result.positionError).toBeCloseTo(0);
    expect(result.headingError).toBe(0);
    expect(result.samples).toHaveLength(41);
  });
  it('reports an ideal movement even when coarse encoders return zero ticks', () => {
    const result = simulateEncoderOdometry({ left: 1, right: 1, duration: 0.1 }, 8);
    expect(result.leftTicks).toBe(0);
    expect(result.pose).toEqual({ x: 0, y: 0, heading: 0 });
    expect(result.positionError).toBeCloseTo(0.005);
  });
  it('mirrors forward ticks and distance when both wheels reverse', () => {
    const forward = simulateEncoderOdometry({ left: 4, right: 4, duration: 5 }, 24);
    const reverse = simulateEncoderOdometry({ left: -4, right: -4, duration: 5 }, 24);
    expect(reverse.leftTicks).toBe(-forward.leftTicks);
    expect(reverse.pose.x).toBeCloseTo(-forward.pose.x);
  });
  it('estimates in-place rotation without estimated translation', () => {
    const result = simulateEncoderOdometry({ left: -4, right: 4, duration: 2 }, 24);
    expect(result.leftTicks).toBe(-result.rightTicks);
    expect(result.pose.x).toBe(0);
    expect(result.pose.y).toBe(0);
    expect(result.pose.heading).toBeGreaterThan(0);
  });
  it('produces a closer pose for the sample curve at finer resolution', () => {
    const input = { left: 2, right: 4, duration: 3 };
    const coarse = simulateEncoderOdometry(input, 8);
    const fine = simulateEncoderOdometry(input, 360);
    expect(fine.positionError).toBeLessThan(coarse.positionError);
    expect(fine.headingError).toBeLessThan(coarse.headingError);
    expect(fine.ideal.pose).toEqual(coarse.ideal.pose);
  });
  it('rejects invalid resolution and invalid drive input', () => {
    for (const resolution of [0, 1.5, Infinity, 4097]) {
      expect(() => simulateEncoderOdometry({ left: 0, right: 0, duration: 0 }, resolution)).toThrow(RangeError);
    }
    expect(() => simulateEncoderOdometry({ left: 13, right: 0, duration: 0 }, 8)).toThrow(RangeError);
  });
});
