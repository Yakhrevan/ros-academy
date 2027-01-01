import { describe, expect, it } from 'vitest';
import {
  mat3Mul,
  quaternionToRpy,
  rpyToQuaternion,
  se2Inverse,
  se2Matrix,
  se3Matrix,
} from './transforms';
import { solvePlanar2LinkFk, solvePlanar2LinkIk } from './kinematics';
import { analyzeSecondOrderSystem, kalman1DStep } from './control';

describe('M13 Robotics Mathematics Engine', () => {
  it('computes exact SE(2) inverse such that T * T^-1 = I', () => {
    const t = se2Matrix(1.25, -0.8, 0.72);
    const inv = se2Inverse(t);
    const prod = mat3Mul(t, inv);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        expect(prod[i][j]).toBeCloseTo(i === j ? 1 : 0, 10);
      }
    }
  });

  it('round-trips ZYX RPY <-> unit quaternion and produces orthogonal SE(3) rotation', () => {
    const roll = 0.35;
    const pitch = -0.22;
    const yaw = 1.15;
    const q = rpyToQuaternion(roll, pitch, yaw);
    const norm = Math.hypot(q.x, q.y, q.z, q.w);
    expect(norm).toBeCloseTo(1, 12);

    const recovered = quaternionToRpy(q);
    expect(recovered.roll).toBeCloseTo(roll, 10);
    expect(recovered.pitch).toBeCloseTo(pitch, 10);
    expect(recovered.yaw).toBeCloseTo(yaw, 10);

    const se3 = se3Matrix({ x: 2, y: -1, z: 0.5 }, roll, pitch, yaw);
    expect(se3[3]).toEqual([0, 0, 0, 1]);
    // Check R^T * R = I for top-left 3x3
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const dot = se3[0][i] * se3[0][j] + se3[1][i] * se3[1][j] + se3[2][i] * se3[2][j];
        expect(dot).toBeCloseTo(i === j ? 1 : 0, 10);
      }
    }
  });

  it('satisfies FK(IK(x, y)) = (x, y) and detects singularities and unreachable targets', () => {
    const l1 = 0.8;
    const l2 = 0.6;
    const targetX = 0.9;
    const targetY = 0.5;

    for (const elbowUp of [false, true]) {
      const ik = solvePlanar2LinkIk(l1, l2, targetX, targetY, elbowUp);
      expect(ik.reachable).toBe(true);
      const fk = solvePlanar2LinkFk(l1, l2, ik.theta1, ik.theta2);
      expect(fk.endEffector.x).toBeCloseTo(targetX, 9);
      expect(fk.endEffector.y).toBeCloseTo(targetY, 9);
    }

    // Singularity at full extension (theta2 = 0) -> det(J) = 0
    const singular = solvePlanar2LinkFk(l1, l2, 0.4, 0);
    expect(singular.determinant).toBeCloseTo(0, 10);

    // Unreachable target beyond L1 + L2
    const unreachable = solvePlanar2LinkIk(l1, l2, 1.5, 0.5);
    expect(unreachable.reachable).toBe(false);
    expect(unreachable.reason).toContain('outside');
  });

  it('computes 1D Kalman update covariance reduction and 2nd-order damping regimes', () => {
    const kf = kalman1DStep(1.0, 0.25, 0.5, 0.05, 1.6, 0.1);
    expect(kf.kalmanGain).toBeGreaterThan(0);
    expect(kf.kalmanGain).toBeLessThan(1);
    expect(kf.posteriorVariance).toBeLessThan(kf.priorVariance);
    expect(kf.posteriorMean).toBeGreaterThan(1.5);
    expect(kf.posteriorMean).toBeLessThan(1.6);

    const underdamped = analyzeSecondOrderSystem(1, 1, 9);
    expect(underdamped.regime).toBe('underdamped');
    expect(underdamped.naturalFreqRadPerSec).toBeCloseTo(3, 10);
    expect(underdamped.percentOvershoot).toBeGreaterThan(0);

    const critical = analyzeSecondOrderSystem(1, 6, 9);
    expect(critical.regime).toBe('critically-damped');
    expect(critical.percentOvershoot).toBe(0);

    const overdamped = analyzeSecondOrderSystem(1, 10, 9);
    expect(overdamped.regime).toBe('overdamped');
  });
});
