import { describe, expect, it } from 'vitest';
import { simulateAckermann } from './ackermann';
const base = { speed: 0.4, steeringDeg: 0, wheelbase: 0.4, duration: 2 };

describe('ideal Ackermann steering', () => {
  it('goes straight with no yaw, side motion, or finite curvature radius', () => {
    const result = simulateAckermann(base);
    expect(result.pose).toEqual({x:0.8,y:0,heading:0});
    expect(result.radius).toBeNull();
  });
  it('gives the inner front wheel a larger angle on both turns', () => {
    const left = simulateAckermann({...base,steeringDeg:30});
    const right = simulateAckermann({...base,steeringDeg:-30});
    expect(left.leftWheel).toBeGreaterThan(left.rightWheel);
    expect(Math.abs(right.rightWheel)).toBeGreaterThan(Math.abs(right.leftWheel));
    expect(left.leftWheel).toBeCloseTo(-right.rightWheel);
    expect(left.pose.y).toBeCloseTo(-right.pose.y);
  });
  it('reverses yaw at a fixed steering angle', () => {
    const forward = simulateAckermann({...base,steeringDeg:30});
    const reverse = simulateAckermann({...base,speed:-0.4,steeringDeg:30});
    expect(reverse.yawRate).toBeCloseTo(-forward.yawRate);
    expect(reverse.pose.x).toBeCloseTo(-forward.pose.x);
    expect(reverse.pose.y).toBeCloseTo(forward.pose.y);
    expect(reverse.radius).toEqual(forward.radius);
  });
  it('cannot turn in place and gives the correct geometric steering limit', () => {
    const result = simulateAckermann({...base,steeringDeg:35,speed:0});
    expect(result.pose).toEqual({x:0,y:0,heading:0});
    expect(result.radius).toBeCloseTo(result.minRadius);
    expect(simulateAckermann({...base,steeringDeg:35,wheelbase:0.8}).minRadius).toBeCloseTo(2*result.minRadius);
  });
  it('integrates a constant quarter-turn about the rear axle', () => {
    const result = simulateAckermann({speed:0.4,wheelbase:0.4,steeringDeg:30,duration:Math.PI*Math.sqrt(3)/2});
    expect(result.samples).toHaveLength(41);
    expect(result.pose.heading).toBeCloseTo(Math.PI/2);
    expect(result.pose.x).toBeCloseTo(0.4*Math.sqrt(3));
    expect(result.pose.y).toBeCloseTo(0.4*Math.sqrt(3));
  });
  it('rejects out-of-range and non-finite inputs', () => {
    for (const patch of [{speed:Infinity},{steeringDeg:36},{wheelbase:0},{duration:-1},{duration:11}]) {
      expect(() => simulateAckermann({...base,...patch})).toThrow(RangeError);
    }
  });
});
