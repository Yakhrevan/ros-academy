export type SpeedSettings = { target: number; kp: number; ki: number; kd: number; load: number; feedback: boolean };
export const speedDefaults: SpeedSettings = { target: 6, kp: 0.16, ki: 0.40, kd: 0.01, load: 0.20, feedback: true };
const maxSpeed = 12;
const dt = 0.05;
const response = 1 - Math.exp(-dt / 0.35);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function simulateWheelSpeed(settings: SpeedSettings) {
  const { target, kp, ki, kd, load, feedback } = settings;
  for (const [value, min, max] of [[target, 0, 10], [kp, 0, 0.5], [ki, 0, 1], [kd, 0, 0.05], [load, 0, 0.5]]) {
    if (!Number.isFinite(value) || value < min || value > max) throw new RangeError('Wheel speed settings out of range.');
  }
  if (typeof feedback !== 'boolean') throw new RangeError('Choose whether feedback is enabled.');
  let speed = 0, previous = 0, integral = 0;
  const samples = Array.from({length: 121}, (_, step) => {
    const error = target - speed;
    const derivative = (speed - previous) / dt;
    const feedforward = target / maxSpeed;
    const pd = feedforward + kp * error - kd * derivative;
    if (feedback) {
      const candidate = clamp(integral + ki * error * dt, -1, 1);
      const raw = pd + candidate;
      // Block integration when it would drive the saturated output farther out.
      if (!((raw > 1 && error > 0) || (raw < 0 && error < 0))) integral = candidate;
    }
    const effort = clamp(feedback ? pd + integral : feedforward, 0, 1);
    const sample = { time: step * dt, speed, effort, integral };
    previous = speed;
    const effectiveLoad = step >= 40 ? load : 0;
    const equilibrium = Math.max(0, maxSpeed * (effort - effectiveLoad));
    speed += (equilibrium - speed) * response;
    return sample;
  });
  const final = samples[samples.length - 1];
  return {
    samples, finalSpeed: final.speed,
    finalError: Math.abs(target - final.speed),
    rmsAfterLoad: Math.sqrt(samples.slice(40).reduce((sum, point) => sum + (target - point.speed) ** 2, 0) / 81),
  };
}
