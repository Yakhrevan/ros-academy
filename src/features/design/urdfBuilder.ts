export type LinkShape = 'box' | 'cylinder' | 'sphere';
export type JointType = 'fixed' | 'revolute' | 'continuous' | 'prismatic';
export type SensorKind = 'lidar-2d' | 'imu' | 'rgbd-camera';

export interface UrdfLink {
  readonly name: string;
  readonly shape: LinkShape;
  readonly size: readonly [number, number, number]; // box: [x,y,z], cylinder: [r, r, len], sphere: [r, r, r]
  readonly massKg: number;
  readonly colorHex: string;
}

export interface UrdfJoint {
  readonly name: string;
  readonly type: JointType;
  readonly parent: string;
  readonly child: string;
  readonly originXyz: readonly [number, number, number];
  readonly originRpy: readonly [number, number, number];
  readonly axis: readonly [number, number, number];
  readonly effortLimit?: number;
  readonly velocityLimit?: number;
}

export interface UrdfSensor {
  readonly name: string;
  readonly kind: SensorKind;
  readonly parentLink: string;
  readonly topic: string;
  readonly updateRateHz: number;
}

export interface RobotDescription {
  readonly name: string;
  readonly links: readonly UrdfLink[];
  readonly joints: readonly UrdfJoint[];
  readonly sensors: readonly UrdfSensor[];
}

export interface InertiaTensor {
  readonly ixx: number;
  readonly iyy: number;
  readonly izz: number;
}

export function computeLinkInertia(link: UrdfLink): InertiaTensor {
  const m = Math.max(0.001, link.massKg);
  const [sx, sy, sz] = link.size;
  if (link.shape === 'cylinder') {
    const r = Math.max(0.001, sx);
    const h = Math.max(0.001, sz);
    const ixy = (m * (3 * r * r + h * h)) / 12;
    return { ixx: ixy, iyy: ixy, izz: 0.5 * m * r * r };
  }
  if (link.shape === 'sphere') {
    const r = Math.max(0.001, sx);
    const i = 0.4 * m * r * r;
    return { ixx: i, iyy: i, izz: i };
  }
  return {
    ixx: (m * (sy * sy + sz * sz)) / 12,
    iyy: (m * (sx * sx + sz * sz)) / 12,
    izz: (m * (sx * sx + sy * sy)) / 12,
  };
}

export interface TfValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly reachableLinks: readonly string[];
}

export function validateRobotDescription(robot: RobotDescription): TfValidationResult {
  const errors: string[] = [];
  const linkNames = new Set(robot.links.map((l) => l.name));

  if (!linkNames.has('base_link')) {
    errors.push('Root link "base_link" is missing.');
  }

  for (const link of robot.links) {
    if (link.massKg <= 0) {
      errors.push(`Link "${link.name}" must have mass > 0 kg.`);
    }
  }

  const adj = new Map<string, string[]>();
  for (const joint of robot.joints) {
    if (!linkNames.has(joint.parent)) {
      errors.push(`Joint "${joint.name}" references unknown parent "${joint.parent}".`);
    }
    if (!linkNames.has(joint.child)) {
      errors.push(`Joint "${joint.name}" references unknown child "${joint.child}".`);
    }
    if (joint.parent === joint.child) {
      errors.push(`Joint "${joint.name}" forms a self-loop on "${joint.parent}".`);
    }
    const list = adj.get(joint.parent) ?? [];
    list.push(joint.child);
    adj.set(joint.parent, list);
  }

  // BFS/DFS from base_link to detect cycles and orphan links
  const visited = new Set<string>();
  const stack = new Set<string>();
  let cycleFound = false;

  const dfs = (node: string) => {
    visited.add(node);
    stack.add(node);
    for (const next of adj.get(node) ?? []) {
      if (stack.has(next)) {
        cycleFound = true;
      } else if (!visited.has(next)) {
        dfs(next);
      }
    }
    stack.delete(node);
  };

  if (linkNames.has('base_link')) {
    dfs('base_link');
  }

  if (cycleFound) {
    errors.push('Kinematic tree contains a cycle; TF2 requires a directed acyclic tree.');
  }

  for (const link of robot.links) {
    if (link.name !== 'base_link' && !visited.has(link.name)) {
      errors.push(`Orphan link "${link.name}" is not connected to base_link.`);
    }
  }

  for (const sensor of robot.sensors) {
    if (!linkNames.has(sensor.parentLink)) {
      errors.push(`Sensor "${sensor.name}" attached to unknown link "${sensor.parentLink}".`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    reachableLinks: Array.from(visited),
  };
}

export function generateUrdfXml(robot: RobotDescription): string {
  const lines: string[] = [
    '<?xml version="1.0"?>',
    `<robot name="${robot.name}">`,
  ];

  for (const link of robot.links) {
    const inertia = computeLinkInertia(link);
    const geomTag =
      link.shape === 'cylinder'
        ? `<cylinder radius="${link.size[0]}" length="${link.size[2]}"/>`
        : link.shape === 'sphere'
          ? `<sphere radius="${link.size[0]}"/>`
          : `<box size="${link.size[0]} ${link.size[1]} ${link.size[2]}"/>`;

    lines.push(`  <link name="${link.name}">`);
    lines.push('    <inertial>');
    lines.push(`      <mass value="${link.massKg.toFixed(3)}"/>`);
    lines.push(
      `      <inertia ixx="${inertia.ixx.toFixed(5)}" ixy="0" ixz="0" iyy="${inertia.iyy.toFixed(5)}" iyz="0" izz="${inertia.izz.toFixed(5)}"/>`,
    );
    lines.push('    </inertial>');
    lines.push(`    <visual><geometry>${geomTag}</geometry></visual>`);
    lines.push(`    <collision><geometry>${geomTag}</geometry></collision>`);
    lines.push('  </link>');
  }

  for (const joint of robot.joints) {
    lines.push(`  <joint name="${joint.name}" type="${joint.type}">`);
    lines.push(`    <parent link="${joint.parent}"/>`);
    lines.push(`    <child link="${joint.child}"/>`);
    lines.push(
      `    <origin xyz="${joint.originXyz.join(' ')}" rpy="${joint.originRpy.join(' ')}"/>`,
    );
    if (joint.type !== 'fixed') {
      lines.push(`    <axis xyz="${joint.axis.join(' ')}"/>`);
      lines.push(
        `    <limit effort="${joint.effortLimit ?? 25}" velocity="${joint.velocityLimit ?? 6}"/>`,
      );
    }
    lines.push('  </joint>');
  }

  for (const sensor of robot.sensors) {
    lines.push(`  <!-- Sensor: ${sensor.name} (${sensor.kind}) on ${sensor.parentLink} @ ${sensor.updateRateHz} Hz -> ${sensor.topic} -->`);
  }

  lines.push('</robot>');
  return lines.join('\n');
}

export const DEFAULT_AMR_ROBOT: RobotDescription = {
  name: 'academy_amr',
  links: [
    { name: 'base_link', shape: 'box', size: [0.55, 0.38, 0.16], massKg: 14.0, colorHex: '#3b82f6' },
    { name: 'left_wheel_link', shape: 'cylinder', size: [0.08, 0.08, 0.04], massKg: 1.2, colorHex: '#94a3b8' },
    { name: 'right_wheel_link', shape: 'cylinder', size: [0.08, 0.08, 0.04], massKg: 1.2, colorHex: '#94a3b8' },
    { name: 'laser_link', shape: 'cylinder', size: [0.04, 0.04, 0.05], massKg: 0.25, colorHex: '#38bdf8' },
  ],
  joints: [
    { name: 'left_wheel_joint', type: 'continuous', parent: 'base_link', child: 'left_wheel_link', originXyz: [0, 0.21, -0.04], originRpy: [1.5708, 0, 0], axis: [0, 0, 1] },
    { name: 'right_wheel_joint', type: 'continuous', parent: 'base_link', child: 'right_wheel_link', originXyz: [0, -0.21, -0.04], originRpy: [1.5708, 0, 0], axis: [0, 0, 1] },
    { name: 'laser_joint', type: 'fixed', parent: 'base_link', child: 'laser_link', originXyz: [0.2, 0, 0.11], originRpy: [0, 0, 0], axis: [0, 0, 1] },
  ],
  sensors: [
    { name: 'front_lidar', kind: 'lidar-2d', parentLink: 'laser_link', topic: '/scan', updateRateHz: 15 },
    { name: 'chassis_imu', kind: 'imu', parentLink: 'base_link', topic: '/imu/data', updateRateHz: 100 },
  ],
};
