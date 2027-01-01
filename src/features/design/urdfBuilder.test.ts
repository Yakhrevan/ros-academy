import { describe, expect, it } from 'vitest';
import {
  computeLinkInertia,
  DEFAULT_AMR_ROBOT,
  generateUrdfXml,
  validateRobotDescription,
} from './urdfBuilder';

describe('M18 Robot Design Studio URDF builder & TF validator', () => {
  it('validates the default AMR description and generates valid URDF XML', () => {
    const check = validateRobotDescription(DEFAULT_AMR_ROBOT);
    expect(check.valid).toBe(true);
    expect(check.errors).toHaveLength(0);
    expect(check.reachableLinks).toHaveLength(4);

    const xml = generateUrdfXml(DEFAULT_AMR_ROBOT);
    expect(xml).toContain('<robot name="academy_amr">');
    expect(xml).toContain('<link name="base_link">');
    expect(xml).toContain('<joint name="left_wheel_joint" type="continuous">');
  });

  it('computes positive solid-body inertia tensors and catches cycles/orphans', () => {
    const inertia = computeLinkInertia(DEFAULT_AMR_ROBOT.links[0]);
    expect(inertia.ixx).toBeGreaterThan(0);
    expect(inertia.iyy).toBeGreaterThan(0);
    expect(inertia.izz).toBeGreaterThan(0);

    const broken = {
      ...DEFAULT_AMR_ROBOT,
      joints: [
        ...DEFAULT_AMR_ROBOT.joints.slice(0, 2),
        { name: 'bad_cycle', type: 'fixed' as const, parent: 'left_wheel_link', child: 'base_link', originXyz: [0, 0, 0] as const, originRpy: [0, 0, 0] as const, axis: [0, 0, 1] as const },
      ],
    };
    const check = validateRobotDescription(broken);
    expect(check.valid).toBe(false);
    expect(check.errors.some((e) => e.includes('cycle'))).toBe(true);
    expect(check.errors.some((e) => e.includes('Orphan link "laser_link"'))).toBe(true);
  });
});
