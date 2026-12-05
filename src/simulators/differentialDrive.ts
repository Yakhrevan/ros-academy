export type DriveInput = { left: number; right: number; duration: number };
export type Pose = { x: number; y: number; heading: number };

export const wheelRadius = 0.05;
export const trackWidth = 0.30;

/** Ideal two-wheel rolling model. Angular speed in rad/s, duration in s. */
export function simulateDifferentialDrive({ left, right, duration }: DriveInput) {
  if (!Number.isFinite(left) || !Number.isFinite(right) ||
      Math.abs(left) > 12 || Math.abs(right) > 12 ||
      !Number.isFinite(duration) || duration < 0 || duration > 10) {
    throw new RangeError('Wheel speeds must be within ±12 rad/s and duration within 0–10 s.');
  }
  const velocity = wheelRadius * (right + left) / 2;
  const turnRate = wheelRadius * (right - left) / trackWidth;
  const samples: Pose[] = Array.from({ length: 41 }, (_, i) => {
    const time = duration * i / 40;
    const heading = turnRate * time;
    const half = heading / 2;
    // Midpoint direction and sinc give the exact arc, including straight motion.
    const distance = velocity * time * (half === 0 ? 1 : Math.sin(half) / half);
    return { x: distance * Math.cos(half), y: distance * Math.sin(half), heading };
  });
  return { velocity, turnRate, samples, pose: samples[40] };
}
