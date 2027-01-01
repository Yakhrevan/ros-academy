export type RobotPlatformType =
  | 'differential'
  | 'skid-steer'
  | 'tricycle'
  | 'ackermann'
  | 'mecanum'
  | 'omni-3'
  | 'swerve'
  | 'forklift-amr';

export type FaultInjectionMode =
  | 'none'
  | 'encoder-stall'
  | 'lidar-dropout'
  | 'steering-bias';

export interface AdvancedSimConfig {
  readonly platform: RobotPlatformType;
  readonly linearCmdMps: number;
  readonly lateralCmdMps: number;
  readonly angularCmdRadps: number;
  readonly durationSec: number;
  readonly dtSec: number;
  readonly seed: number;
  readonly noiseStdM: number;
  readonly wheelSlipRatio: number;
  readonly fault: FaultInjectionMode;
}

export interface SimTraceFrame {
  readonly t: number;
  readonly trueX: number;
  readonly trueY: number;
  readonly trueYaw: number;
  readonly odomX: number;
  readonly odomY: number;
  readonly odomYaw: number;
  readonly lidarValid: boolean;
  readonly faultActive: boolean;
}

export interface AdvancedSimResult {
  readonly platform: RobotPlatformType;
  readonly frames: readonly SimTraceFrame[];
  readonly finalErrorM: number;
  readonly pathLengthM: number;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng: () => number, std: number): number {
  if (std <= 0) return 0;
  const u1 = Math.max(1e-9, rng());
  const u2 = rng();
  return std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Deterministic multi-platform 2D kinematics + noise + fault-injection trajectory simulator.
 */
export function simulateTrajectory(config: AdvancedSimConfig): AdvancedSimResult {
  const rng = mulberry32(config.seed);
  const steps = Math.max(1, Math.round(config.durationSec / Math.max(0.01, config.dtSec)));
  const dt = Math.max(0.01, config.dtSec);
  const slipScale = Math.max(0.1, 1 - Math.max(0, Math.min(0.8, config.wheelSlipRatio)));
  const holonomic =
    config.platform === 'mecanum' || config.platform === 'omni-3' || config.platform === 'swerve';

  let trueX = 0;
  let trueY = 0;
  let trueYaw = 0;
  let odomX = 0;
  let odomY = 0;
  let odomYaw = 0;
  let pathLengthM = 0;

  const frames: SimTraceFrame[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = Number((i * dt).toFixed(3));
    const faultWindow = i >= Math.floor(steps * 0.4) && i <= Math.floor(steps * 0.7);
    const faultActive = config.fault !== 'none' && faultWindow;
    const lidarValid = !(config.fault === 'lidar-dropout' && faultActive);

    frames.push({
      t,
      trueX,
      trueY,
      trueYaw,
      odomX,
      odomY,
      odomYaw,
      lidarValid,
      faultActive,
    });

    if (i === steps) break;

    const vx = config.linearCmdMps;
    const vy = holonomic ? config.lateralCmdMps : 0;
    const omegaBias = config.fault === 'steering-bias' && faultActive ? 0.35 : 0;
    const omega = config.angularCmdRadps + omegaBias;

    const trueVx = vx * slipScale;
    const trueVy = vy * slipScale;
    const trueOmega = omega * (config.platform === 'skid-steer' ? slipScale * 0.92 : slipScale);

    const dxTrue = (trueVx * Math.cos(trueYaw) - trueVy * Math.sin(trueYaw)) * dt;
    const dyTrue = (trueVx * Math.sin(trueYaw) + trueVy * Math.cos(trueYaw)) * dt;
    trueX += dxTrue;
    trueY += dyTrue;
    trueYaw += trueOmega * dt;
    pathLengthM += Math.hypot(dxTrue, dyTrue);

    if (!(config.fault === 'encoder-stall' && faultActive)) {
      const noisyVx = vx + gaussian(rng, config.noiseStdM);
      const noisyVy = vy + gaussian(rng, config.noiseStdM);
      odomX += (noisyVx * Math.cos(odomYaw) - noisyVy * Math.sin(odomYaw)) * dt;
      odomY += (noisyVx * Math.sin(odomYaw) + noisyVy * Math.cos(odomYaw)) * dt;
      odomYaw += omega * dt;
    }
  }

  const last = frames[frames.length - 1];
  const finalErrorM = Math.hypot(last.trueX - last.odomX, last.trueY - last.odomY);
  return {
    platform: config.platform,
    frames,
    finalErrorM,
    pathLengthM,
  };
}
