export const GYRO_STEP_SECONDS = 0.125;
export const GYRO_DEFAULTS = { yawRate: 0, bias: 2, duration: 6 };

export function simulateYawGyro(yawRate: number, bias: number, duration: number) {
  if (![yawRate, bias, duration].every(Number.isFinite) || duration < 0 || duration > 12) {
    throw new RangeError('Yaw gyro inputs must be finite and duration within 0–12 s');
  }
  const measuredRate = yawRate + bias;
  const frames = [{ time: 0, actual: 0, estimate: 0 }];
  let time = 0;
  let estimate = 0;
  while (time < duration) {
    const next = Math.min(time + GYRO_STEP_SECONDS, duration);
    estimate += measuredRate * (next - time);
    frames.push({ time: next, actual: yawRate * next, estimate });
    time = next;
  }
  const last = frames[frames.length - 1];
  return { measuredRate, frames, last, drift: last.estimate - last.actual };
}
