export type Reflector = { rangeM: number; bearingDeg: number };

export const SOUND_SPEED_MPS = 343;
export const BLIND_RANGE_M = 0.2;
export const ULTRASONIC_SCENES = {
  warehouse: [
    { rangeM: 0.12, bearingDeg: 0 },
    { rangeM: 1.2, bearingDeg: 12 },
    { rangeM: 2.4, bearingDeg: 0 },
  ],
  offset: [{ rangeM: 1.5, bearingDeg: -22 }],
  empty: [],
} satisfies Record<string, readonly Reflector[]>;

export function measureEcho(reflectors: readonly Reflector[], fieldOfViewDeg: number, maxRangeM: number) {
  const timeoutMs = 2000 * maxRangeM / SOUND_SPEED_MPS;
  let nearest: number | null = null;
  for (const { rangeM, bearingDeg } of reflectors) {
    if (Math.abs(bearingDeg) <= fieldOfViewDeg / 2 && rangeM >= BLIND_RANGE_M && rangeM <= maxRangeM &&
        (nearest === null || rangeM < nearest)) nearest = rangeM;
  }
  return nearest === null
    ? { rangeM: null, echoMs: null, timeoutMs }
    : { rangeM: nearest, echoMs: 2000 * nearest / SOUND_SPEED_MPS, timeoutMs };
}
