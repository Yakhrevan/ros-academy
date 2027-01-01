export interface KalmanStepResult {
  readonly priorMean: number;
  readonly priorVariance: number;
  readonly kalmanGain: number;
  readonly posteriorMean: number;
  readonly posteriorVariance: number;
}

/**
 * Scalar 1D discrete Kalman filter predict + update step.
 */
export function kalman1DStep(
  stateMean: number,
  stateVariance: number,
  controlDelta: number,
  processNoiseQ: number,
  measurementZ: number,
  measurementNoiseR: number,
): KalmanStepResult {
  const priorMean = stateMean + controlDelta;
  const priorVariance = Math.max(1e-12, stateVariance + processNoiseQ);
  const denom = priorVariance + Math.max(1e-12, measurementNoiseR);
  const kalmanGain = priorVariance / denom;
  const posteriorMean = priorMean + kalmanGain * (measurementZ - priorMean);
  const posteriorVariance = (1 - kalmanGain) * priorVariance;

  return {
    priorMean,
    priorVariance,
    kalmanGain,
    posteriorMean,
    posteriorVariance,
  };
}

export interface SecondOrderMetrics {
  readonly dampingRatio: number;
  readonly naturalFreqRadPerSec: number;
  readonly regime: 'underdamped' | 'critically-damped' | 'overdamped';
  readonly percentOvershoot: number;
  readonly settlingTime2PctSec: number;
}

/**
 * Compute standard 2nd-order linear system metrics for m*x'' + c*x' + k*x = k*u.
 */
export function analyzeSecondOrderSystem(
  massKg: number,
  dampingNsPerM: number,
  stiffnessNPerM: number,
): SecondOrderMetrics {
  const m = Math.max(1e-6, massKg);
  const k = Math.max(1e-6, stiffnessNPerM);
  const c = Math.max(0, dampingNsPerM);

  const wn = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(m * k));

  let regime: SecondOrderMetrics['regime'] = 'underdamped';
  if (Math.abs(zeta - 1) < 1e-4) regime = 'critically-damped';
  else if (zeta > 1) regime = 'overdamped';

  const percentOvershoot =
    zeta < 1 ? 100 * Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) : 0;

  const settlingTime2PctSec = zeta > 0 ? 4 / (zeta * wn) : Infinity;

  return {
    dampingRatio: zeta,
    naturalFreqRadPerSec: wn,
    regime,
    percentOvershoot,
    settlingTime2PctSec,
  };
}
