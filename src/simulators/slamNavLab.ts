export interface LandmarkObservation {
  readonly id: string;
  readonly trueX: number;
  readonly trueY: number;
  readonly measuredRangeM: number;
  readonly measuredBearingRad: number;
}

export interface Pose2D {
  readonly x: number;
  readonly y: number;
  readonly yaw: number;
}

/**
 * Compute innovation residual between predicted landmark observation and measured range/bearing.
 */
export function computeLandmarkResidual(
  pose: Pose2D,
  lm: LandmarkObservation,
): { readonly rangeErrorM: number; readonly bearingErrorRad: number } {
  const dx = lm.trueX - pose.x;
  const dy = lm.trueY - pose.y;
  const predRange = Math.hypot(dx, dy);
  const predBearing = Math.atan2(dy, dx) - pose.yaw;
  let bearingDiff = lm.measuredBearingRad - predBearing;
  while (bearingDiff > Math.PI) bearingDiff -= 2 * Math.PI;
  while (bearingDiff < -Math.PI) bearingDiff += 2 * Math.PI;
  return {
    rangeErrorM: lm.measuredRangeM - predRange,
    bearingErrorRad: bearingDiff,
  };
}

/**
 * Evaluate DWA-style dynamic window safety clearance for candidate (v, omega).
 */
export function evaluateVelocityClearance(
  vMps: number,
  omegaRadps: number,
  obstacleX: number,
  obstacleY: number,
  robotRadiusM: number,
  horizonSec = 1.5,
): { readonly safe: boolean; readonly minClearanceM: number } {
  let x = 0;
  let y = 0;
  let yaw = 0;
  const dt = 0.1;
  const steps = Math.max(1, Math.round(horizonSec / dt));
  let minClearanceM = Infinity;

  for (let i = 0; i <= steps; i++) {
    const dist = Math.hypot(obstacleX - x, obstacleY - y) - robotRadiusM;
    if (dist < minClearanceM) minClearanceM = dist;
    x += vMps * Math.cos(yaw) * dt;
    y += vMps * Math.sin(yaw) * dt;
    yaw += omegaRadps * dt;
  }

  return { safe: minClearanceM > 0.05, minClearanceM };
}
