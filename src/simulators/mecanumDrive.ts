export type Twist = { vx: number; vy: number; omega: number };
export type MecanumWheels = { fl: number; fr: number; rl: number; rr: number };
export const mecanum = { radius: 0.05, halfLength: 0.15, halfWidth: 0.14, wheelLimit: 12 } as const;
const k = mecanum.halfLength + mecanum.halfWidth;
const r = mecanum.radius;

function assertFinite(values: number[]) {
  if (!values.every(Number.isFinite)) throw new RangeError('Use finite Mecanum inputs.');
}

/** X-roller convention: +x forward, +y left, +yaw counterclockwise; rad/s at each wheel. */
export function inverseMecanum({ vx, vy, omega }: Twist): MecanumWheels {
  assertFinite([vx, vy, omega]);
  return {
    fl: (vx - vy - k * omega) / r,
    fr: (vx + vy + k * omega) / r,
    rl: (vx + vy - k * omega) / r,
    rr: (vx - vy + k * omega) / r,
  };
}

/** The least-squares chassis twist for the four ideal wheel speeds. */
export function forwardMecanum({ fl, fr, rl, rr }: MecanumWheels): Twist {
  assertFinite([fl, fr, rl, rr]);
  return {
    vx: r * (fl + fr + rl + rr) / 4,
    vy: r * (-fl + fr + rl - rr) / 4,
    omega: r * (-fl + fr - rl + rr) / (4 * k),
  };
}

export function simulateMecanum(request: Twist, duration: number) {
  const { vx, vy, omega } = request;
  assertFinite([vx, vy, omega, duration]);
  if (Math.abs(vx) > 0.6 || Math.abs(vy) > 0.6 || Math.abs(omega) > 2 || duration < 0 || duration > 10) {
    throw new RangeError('Commands exceed simulated bounds.');
  }
  const raw = inverseMecanum(request);
  const peak = Math.max(...Object.values(raw).map(Math.abs));
  const scale = peak > mecanum.wheelLimit ? mecanum.wheelLimit / peak : 1;
  const wheels: MecanumWheels = { fl: raw.fl * scale, fr: raw.fr * scale, rl: raw.rl * scale, rr: raw.rr * scale };
  const realized = forwardMecanum(wheels);
  const samples = Array.from({length: 41}, (_, i) => {
    const t = duration * i / 40;
    const heading = realized.omega * t;
    // Exact constant-body-twist integration relative to the initial orientation.
    const half = heading / 2;
    const gain = t * (half === 0 ? 1 : Math.sin(half) / half);
    return {
      x: gain * (realized.vx * Math.cos(half) - realized.vy * Math.sin(half)),
      y: gain * (realized.vx * Math.sin(half) + realized.vy * Math.cos(half)),
      heading,
    };
  });
  return { wheels, scale, realized, samples, pose: samples[40] };
}
