import { describe, expect, it } from 'vitest';
import { simulateTrajectory, type AdvancedSimConfig } from './advancedSim';

const baseCfg: AdvancedSimConfig = {
  platform: 'differential',
  linearCmdMps: 0.8,
  lateralCmdMps: 0.4,
  angularCmdRadps: 0.25,
  durationSec: 4,
  dtSec: 0.1,
  seed: 42,
  noiseStdM: 0.05,
  wheelSlipRatio: 0.1,
  fault: 'none',
};

describe('M17 Advanced Simulation Engine', () => {
  it('produces identical deterministic replay for the same seed and config', () => {
    const a = simulateTrajectory(baseCfg);
    const b = simulateTrajectory(baseCfg);
    expect(a.frames).toEqual(b.frames);
    expect(a.finalErrorM).toBe(b.finalErrorM);
  });

  it('supports holonomic lateral motion on mecanum/swerve/omni-3 but constrains differential', () => {
    const diff = simulateTrajectory({ ...baseCfg, linearCmdMps: 0, lateralCmdMps: 0.6, angularCmdRadps: 0, slipScale: 0 } as AdvancedSimConfig);
    const swerve = simulateTrajectory({ ...baseCfg, platform: 'swerve', linearCmdMps: 0, lateralCmdMps: 0.6, angularCmdRadps: 0 });
    expect(diff.pathLengthM).toBe(0);
    expect(swerve.pathLengthM).toBeGreaterThan(1.5);
  });

  it('injects encoder-stall and lidar-dropout faults deterministically', () => {
    const stall = simulateTrajectory({ ...baseCfg, fault: 'encoder-stall' });
    const stalledFrames = stall.frames.filter((f) => f.faultActive);
    expect(stalledFrames.length).toBeGreaterThan(0);
    expect(stalledFrames[0].odomX).toBeCloseTo(stalledFrames[stalledFrames.length - 1].odomX, 10);

    const dropout = simulateTrajectory({ ...baseCfg, fault: 'lidar-dropout' });
    expect(dropout.frames.some((f) => !f.lidarValid)).toBe(true);
  });
});
