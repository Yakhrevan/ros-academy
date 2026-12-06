import { describe, expect, it } from 'vitest';
import { BLIND_RANGE_M, measureEcho, SOUND_SPEED_MPS, ULTRASONIC_SCENES } from './ultrasonic';

describe('ideal ultrasonic echo', () => {
  it('picks the nearest eligible reflector irrespective of input order', () => {
    expect(measureEcho([...ULTRASONIC_SCENES.warehouse].reverse(), 40, 4).rangeM).toBe(1.2);
  });
  it('uses a full width symmetric around the forward direction', () => {
    expect(measureEcho(ULTRASONIC_SCENES.offset, 40, 4).rangeM).toBeNull();
    expect(measureEcho(ULTRASONIC_SCENES.offset, 44, 4).rangeM).toBe(1.5);
  });
  it('excludes targets closer than the blind range but accepts its boundary', () => {
    expect(measureEcho([{ rangeM: 0.12, bearingDeg: 0 }], 40, 4).rangeM).toBeNull();
    expect(measureEcho([{ rangeM: BLIND_RANGE_M, bearingDeg: 0 }], 40, 4).rangeM).toBe(BLIND_RANGE_M);
  });
  it('distinguishes an exact maximum-range hit from timing out without one', () => {
    const hit = measureEcho([{ rangeM: 4, bearingDeg: 0 }], 40, 4);
    expect(hit.rangeM).toBe(4);
    expect(hit.echoMs).toBe(hit.timeoutMs);
    const miss = measureEcho([{ rangeM: 4.01, bearingDeg: 0 }], 40, 4);
    expect(miss).toEqual({ rangeM: null, echoMs: null, timeoutMs: hit.timeoutMs });
  });
  it('uses the sound path out and back, not a one-way time', () => {
    const hit = measureEcho([{ rangeM: 1.715, bearingDeg: 0 }], 40, 4);
    expect(hit.echoMs).toBeCloseTo(10);
    expect(SOUND_SPEED_MPS * hit.echoMs! / 2000).toBeCloseTo(1.715);
  });
});
