export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface Quaternion {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

export type Mat3 = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
  readonly [number, number, number],
];

export type Mat4 = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
];

/**
 * Construct an SE(2) homogeneous transformation matrix from (x, y, theta [rad]).
 */
export function se2Matrix(x: number, y: number, thetaRad: number): Mat3 {
  const c = Math.cos(thetaRad);
  const s = Math.sin(thetaRad);
  return [
    [c, -s, x],
    [s, c, y],
    [0, 0, 1],
  ];
}

/**
 * Compute the exact analytical inverse of an SE(2) homogeneous transform.
 */
export function se2Inverse(m: Mat3): Mat3 {
  const c = m[0][0];
  const s = m[1][0];
  const tx = m[0][2];
  const ty = m[1][2];
  return [
    [c, s, -(c * tx + s * ty)],
    [-s, c, s * tx - c * ty],
    [0, 0, 1],
  ];
}

export function mat3Mul(a: Mat3, b: Mat3): Mat3 {
  const out: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      out[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
    }
  }
  return out as unknown as Mat3;
}

/**
 * Convert intrinsic ZYX Euler angles (roll, pitch, yaw in radians) to a unit quaternion.
 */
export function rpyToQuaternion(roll: number, pitch: number, yaw: number): Quaternion {
  const cr = Math.cos(roll * 0.5);
  const sr = Math.sin(roll * 0.5);
  const cp = Math.cos(pitch * 0.5);
  const sp = Math.sin(pitch * 0.5);
  const cy = Math.cos(yaw * 0.5);
  const sy = Math.sin(yaw * 0.5);

  return {
    w: cr * cp * cy + sr * sp * sy,
    x: sr * cp * cy - cr * sp * sy,
    y: cr * sp * cy + sr * cp * sy,
    z: cr * cp * sy - sr * sp * cy,
  };
}

/**
 * Convert a unit quaternion to ZYX Euler angles (roll, pitch, yaw in radians).
 */
export function quaternionToRpy(q: Quaternion): { roll: number; pitch: number; yaw: number } {
  const norm = Math.hypot(q.x, q.y, q.z, q.w) || 1;
  const x = q.x / norm;
  const y = q.y / norm;
  const z = q.z / norm;
  const w = q.w / norm;

  const sinrCosp = 2 * (w * x + y * z);
  const cosrCosp = 1 - 2 * (x * x + y * y);
  const roll = Math.atan2(sinrCosp, cosrCosp);

  const sinp = 2 * (w * y - z * x);
  const pitch = Math.abs(sinp) >= 1 ? Math.sign(sinp) * (Math.PI / 2) : Math.asin(sinp);

  const sinyCosp = 2 * (w * z + x * y);
  const cosyCosp = 1 - 2 * (y * y + z * z);
  const yaw = Math.atan2(sinyCosp, cosyCosp);

  return { roll, pitch, yaw };
}

/**
 * Build a 4x4 SE(3) homogeneous transform from translation + ZYX RPY (radians).
 */
export function se3Matrix(translation: Vec3, roll: number, pitch: number, yaw: number): Mat4 {
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);

  return [
    [cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr, translation.x],
    [sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr, translation.y],
    [-sp, cp * sr, cp * cr, translation.z],
    [0, 0, 0, 1],
  ];
}
