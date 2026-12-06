export type SteeringInput = { speed: number; steeringDeg: number; wheelbase: number; duration: number };
export const steeringLimitDeg = 35;
export const axleTrack = 0.22;
const radians = (degrees: number) => degrees * Math.PI / 180;

export function simulateAckermann({ speed, steeringDeg, wheelbase, duration }: SteeringInput) {
  const bounds = [[speed, -0.6, 0.6], [steeringDeg, -steeringLimitDeg, steeringLimitDeg],
    [wheelbase, 0.18, 0.8], [duration, 0, 10]];
  if (bounds.some(([value, min, max]) => !Number.isFinite(value) || value < min || value > max)) {
    throw new RangeError('Ackermann inputs must be finite and within lab limits.');
  }
  const curvature = Math.tan(radians(steeringDeg)) / wheelbase;
  const yawRate = speed * curvature;
  const leftWheel = Math.atan2(wheelbase * curvature, 1 - axleTrack * curvature / 2);
  const rightWheel = Math.atan2(wheelbase * curvature, 1 + axleTrack * curvature / 2);
  const samples = Array.from({ length: 41 }, (_, i) => {
    const t = duration * i / 40;
    const heading = yawRate * t;
    const half = heading / 2;
    const arc = speed * t * (half === 0 ? 1 : Math.sin(half) / half);
    return { x: arc * Math.cos(half), y: arc * Math.sin(half), heading };
  });
  return {
    yawRate, leftWheel, rightWheel, curvature,
    radius: curvature === 0 ? null : 1 / Math.abs(curvature),
    minRadius: wheelbase / Math.tan(radians(steeringLimitDeg)),
    pose: samples[40],
    samples,
  };
}
