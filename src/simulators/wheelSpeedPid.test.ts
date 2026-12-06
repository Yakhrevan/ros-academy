import { describe, expect, it } from 'vitest';
import { simulateWheelSpeed, speedDefaults } from './wheelSpeedPid';

describe('wheel speed control model', () => {
  it('has deterministic fixed-step output and an inert zero target', () => {
    const settings = { ...speedDefaults, target: 0 };
    const result = simulateWheelSpeed(settings);
    expect(result).toEqual(simulateWheelSpeed(settings));
    expect(result.samples).toHaveLength(121);
    expect(result.samples[0].time).toBe(0);
    expect(result.samples[120].time).toBe(6);
    expect(result.samples.every(p => p.speed === 0 && p.effort === 0)).toBe(true);
  });
  it('open loop loses speed after the load step', () => {
    const result = simulateWheelSpeed({ ...speedDefaults, feedback: false });
    expect(result.samples[40].speed).toBeGreaterThan(5.9);
    expect(result.finalSpeed).toBeCloseTo(3.6, 2);
    expect(result.samples.every(p => p.effort === 0.5)).toBe(true);
  });
  it('feedback recovers the default target more closely than open loop', () => {
    const feedback = simulateWheelSpeed(speedDefaults);
    const open = simulateWheelSpeed({ ...speedDefaults, feedback: false });
    expect(feedback.finalError).toBeLessThan(0.10);
    expect(feedback.rmsAfterLoad).toBeLessThan(open.rmsAfterLoad);
  });
  it('bounds effort and blocks further integral windup under an impossible load', () => {
    const result = simulateWheelSpeed({ ...speedDefaults, target: 10, kp: 0.5, ki: 1, kd: 0, load: 0.5 });
    expect(result.samples.every(p => p.effort >= 0 && p.effort <= 1 && p.speed >= 0 && p.speed <= 12)).toBe(true);
    const stop = result.samples.slice(70);
    expect(stop.every(p => p.effort === 1 && p.integral === stop[0].integral)).toBe(true);
  });
  it('rejects invalid or unbounded values', () => {
    for (const patch of [{ target: NaN }, { load: 1 }, { ki: -1 }, { kd: 0.07 }, { kp: Infinity }]) {
      expect(() => simulateWheelSpeed({ ...speedDefaults, ...patch })).toThrow(RangeError);
    }
  });
});
