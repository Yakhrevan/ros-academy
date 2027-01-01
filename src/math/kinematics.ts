export interface PlanarArmState {
  readonly elbow: { readonly x: number; readonly y: number };
  readonly endEffector: { readonly x: number; readonly y: number };
  readonly jacobian: readonly [readonly [number, number], readonly [number, number]];
  readonly determinant: number;
  readonly manipulability: number;
}

export interface PlanarIkSolution {
  readonly reachable: boolean;
  readonly theta1: number;
  readonly theta2: number;
  readonly reason?: string;
}

/**
 * Forward kinematics and analytical Jacobian for a 2-link planar RR manipulator.
 * Units: link lengths in meters, angles in radians.
 */
export function solvePlanar2LinkFk(
  l1: number,
  l2: number,
  theta1: number,
  theta2: number,
): PlanarArmState {
  const x1 = l1 * Math.cos(theta1);
  const y1 = l1 * Math.sin(theta1);
  const x2 = x1 + l2 * Math.cos(theta1 + theta2);
  const y2 = y1 + l2 * Math.sin(theta1 + theta2);

  const j11 = -l1 * Math.sin(theta1) - l2 * Math.sin(theta1 + theta2);
  const j12 = -l2 * Math.sin(theta1 + theta2);
  const j21 = l1 * Math.cos(theta1) + l2 * Math.cos(theta1 + theta2);
  const j22 = l2 * Math.cos(theta1 + theta2);

  const determinant = j11 * j22 - j12 * j21;
  return {
    elbow: { x: x1, y: y1 },
    endEffector: { x: x2, y: y2 },
    jacobian: [
      [j11, j12],
      [j21, j22],
    ],
    determinant,
    manipulability: Math.abs(determinant),
  };
}

/**
 * Analytical inverse kinematics for a 2-link planar RR manipulator.
 */
export function solvePlanar2LinkIk(
  l1: number,
  l2: number,
  targetX: number,
  targetY: number,
  elbowUp = false,
): PlanarIkSolution {
  const r2 = targetX * targetX + targetY * targetY;
  const r = Math.sqrt(r2);
  const maxReach = l1 + l2;
  const minReach = Math.abs(l1 - l2);

  if (r > maxReach + 1e-9 || r < minReach - 1e-9 || l1 <= 0 || l2 <= 0) {
    return {
      reachable: false,
      theta1: 0,
      theta2: 0,
      reason: `Target radius ${r.toFixed(3)} m is outside [${minReach.toFixed(3)}, ${maxReach.toFixed(3)}] m`,
    };
  }

  const cosTheta2 = Math.max(-1, Math.min(1, (r2 - l1 * l1 - l2 * l2) / (2 * l1 * l2)));
  const sinTheta2Mag = Math.sqrt(Math.max(0, 1 - cosTheta2 * cosTheta2));
  const theta2 = Math.atan2(elbowUp ? -sinTheta2Mag : sinTheta2Mag, cosTheta2);

  const k1 = l1 + l2 * Math.cos(theta2);
  const k2 = l2 * Math.sin(theta2);
  const theta1 = Math.atan2(targetY, targetX) - Math.atan2(k2, k1);

  return { reachable: true, theta1, theta2 };
}
