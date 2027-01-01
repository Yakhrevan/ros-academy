import { describe, expect, it } from 'vitest';
import { simulatePidStep } from '../../simulators/controlLab';
import { computeLandmarkResidual, evaluateVelocityClearance } from '../../simulators/slamNavLab';
import { decodeMotorCanFrame, evaluateMcuWatchdog } from './embeddedLab';

describe('M19–M21 Control, SLAM & Embedded Laboratories', () => {
  it('M19: tuned PID tracks setpoint with anti-windup and low steady-state error', () => {
    const res = simulatePidStep({
      setpoint: 1.0,
      kp: 2.2,
      ki: 3.5,
      kd: 0.08,
      dtSec: 0.02,
      durationSec: 3.0,
      uMin: -2.0,
      uMax: 2.0,
      loadDisturbance: 0.2,
      antiWindup: true,
    });
    expect(res.steadyStateError).toBeLessThan(0.05);
    expect(res.maxOvershootPct).toBeLessThan(25);
  });

  it('M20: computes landmark residuals and DWA obstacle clearance', () => {
    const res = computeLandmarkResidual(
      { x: 0, y: 0, yaw: 0 },
      { id: 'lm1', trueX: 3, trueY: 4, measuredRangeM: 5.1, measuredBearingRad: Math.atan2(4, 3) },
    );
    expect(res.rangeErrorM).toBeCloseTo(0.1, 6);
    expect(res.bearingErrorRad).toBeCloseTo(0, 6);

    const hit = evaluateVelocityClearance(1.0, 0, 1.0, 0, 0.25, 1.5);
    expect(hit.safe).toBe(false);
    const clear = evaluateVelocityClearance(0.2, 0.8, 1.0, 0, 0.25, 1.5);
    expect(clear.safe).toBe(true);
  });

  it('M21: decodes CAN motor telemetry and enforces MCU watchdog safe-stop', () => {
    const decoded = decodeMotorCanFrame({
      idHex: '0x181',
      dlc: 8,
      bytes: [0xf4, 0x01, 0x96, 0x00, 0x00, 0, 0, 0], // 500 -> 5.00 rad/s, 150 -> 1.50 A
    });
    expect(decoded.nodeId).toBe(1);
    expect(decoded.velocityRadPerSec).toBeCloseTo(5.0, 5);
    expect(decoded.currentAmps).toBeCloseTo(1.5, 5);

    expect(evaluateMcuWatchdog(50, 100, false)).toBe('RUN');
    expect(evaluateMcuWatchdog(150, 100, false)).toBe('SAFE_STOP_TIMEOUT');
    expect(evaluateMcuWatchdog(10, 100, true)).toBe('SAFE_STOP_ESTOP');
  });
});
