import { describe, expect, it } from 'vitest';
import { forwardMecanum, inverseMecanum, mecanum, simulateMecanum } from './mecanumDrive';

describe('ideal X-roller Mecanum drive', () => {
  it('uses all positive wheel speeds for straight forward motion', () => {
    expect(inverseMecanum({vx:0.2,vy:0,omega:0})).toEqual({fl:4,fr:4,rl:4,rr:4});
  });
  it('strafes left with opposing diagonals and no heading change', () => {
    const result = simulateMecanum({vx:0,vy:0.2,omega:0}, 2);
    expect(result.wheels).toEqual({fl:-4,fr:4,rl:4,rr:-4});
    expect(result.pose).toEqual({x:0,y:0.4,heading:0});
  });
  it('rotates counterclockwise in place with opposite left and right signs', () => {
    const result = simulateMecanum({vx:0,vy:0,omega:1}, 2);
    expect(result.wheels.fl).toBeLessThan(0);
    expect(result.wheels.fr).toBeGreaterThan(0);
    expect(result.wheels.rl).toBeLessThan(0);
    expect(result.wheels.rr).toBeGreaterThan(0);
    expect(result.pose.x).toBeCloseTo(0);
    expect(result.pose.y).toBeCloseTo(0);
    expect(result.pose.heading).toBeCloseTo(2);
  });
  it('round-trips signed mixed twists', () => {
    for (const request of [{vx:0.1,vy:-0.35,omega:1.2},{vx:-0.3,vy:0.15,omega:-0.7}]) {
      const actual = forwardMecanum(inverseMecanum(request));
      expect(actual.vx).toBeCloseTo(request.vx);
      expect(actual.vy).toBeCloseTo(request.vy);
      expect(actual.omega).toBeCloseTo(request.omega);
    }
  });
  it('scales all wheel rates uniformly when over limit', () => {
    const request = {vx:0.6,vy:0.6,omega:2};
    const result = simulateMecanum(request, 2);
    expect(result.scale).toBeLessThan(1);
    expect(Math.max(...Object.values(result.wheels).map(Math.abs))).toBeCloseTo(mecanum.wheelLimit);
    expect(result.realized.vx).toBeCloseTo(request.vx * result.scale);
    expect(result.realized.vy).toBeCloseTo(request.vy * result.scale);
    expect(result.realized.omega).toBeCloseTo(request.omega * result.scale);
  });
  it('integrates an analytic quarter turn and rejects invalid inputs', () => {
    const result = simulateMecanum({vx:0.2,vy:0,omega:1}, Math.PI / 2);
    expect(result.pose.x).toBeCloseTo(0.2);
    expect(result.pose.y).toBeCloseTo(0.2);
    expect(result.samples).toHaveLength(41);
    expect(() => simulateMecanum({vx:0,vy:Infinity,omega:0}, 1)).toThrow(RangeError);
    expect(() => simulateMecanum({vx:0,vy:0,omega:0}, 11)).toThrow(RangeError);
  });
});
