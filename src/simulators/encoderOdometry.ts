import { simulateDifferentialDrive, trackWidth, wheelRadius, type DriveInput, type Pose } from './differentialDrive';

export const encoderResolutions = [8, 24, 120, 360] as const;
const tau = 2 * Math.PI;
const signedRound = (value: number) => (Math.sign(value) * Math.round(Math.abs(value))) || 0;

/** Symmetric nearest-tick virtual encoders, sampled at the same 41 times as the ideal model. */
export function simulateEncoderOdometry(input: DriveInput, ticksPerRevolution: number) {
  if (!Number.isInteger(ticksPerRevolution) || ticksPerRevolution < 1 || ticksPerRevolution > 4096) {
    throw new RangeError('Encoder resolution must be an integer from 1 to 4096 ticks/revolution.');
  }
  const ideal = simulateDifferentialDrive(input);
  const metresPerTick = tau * wheelRadius / ticksPerRevolution;
  let leftTicks = 0, rightTicks = 0;
  let pose: Pose = { x: 0, y: 0, heading: 0 };

  const samples = ideal.samples.map((_, i) => {
    const time = input.duration * i / (ideal.samples.length - 1);
    const left = signedRound(input.left * time * ticksPerRevolution / tau);
    const right = signedRound(input.right * time * ticksPerRevolution / tau);
    const dl = (left - leftTicks) * metresPerTick;
    const dr = (right - rightTicks) * metresPerTick;
    const half = (dr - dl) / (2 * trackWidth);
    const distance = (dl + dr) / 2 * (half === 0 ? 1 : Math.sin(half) / half);
    pose = {
      x: pose.x + distance * Math.cos(pose.heading + half),
      y: pose.y + distance * Math.sin(pose.heading + half),
      heading: (right - left) * metresPerTick / trackWidth,
    };
    leftTicks = left;
    rightTicks = right;
    return pose;
  });
  return {
    ideal,
    samples,
    pose,
    leftTicks,
    rightTicks,
    positionError: Math.hypot(pose.x - ideal.pose.x, pose.y - ideal.pose.y),
    headingError: Math.abs(pose.heading - ideal.pose.heading),
  };
}
