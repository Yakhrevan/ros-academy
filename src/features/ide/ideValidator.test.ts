import { describe, expect, it } from 'vitest';
import { DEFAULT_IDE_FILES } from './workspaceTemplates';
import { validateIdeWorkspace } from './ideValidator';

describe('M15 Engineering IDE static validator', () => {
  it('validates default ROS 2 package template with zero errors', () => {
    const result = validateIdeWorkspace(DEFAULT_IDE_FILES);
    expect(result.passed).toBe(true);
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toHaveLength(0);
    expect(result.logLines[0]).toContain('not native colcon/gcc');
  });

  it('reports missing ament_package() and missing <robot> in URDF', () => {
    const broken = DEFAULT_IDE_FILES.map((file) => {
      if (file.path === 'CMakeLists.txt') return { ...file, content: 'project(demo)\n' };
      if (file.path === 'urdf/amr_robot.urdf.xacro') return { ...file, content: '<xml/>' };
      return file;
    });
    const result = validateIdeWorkspace(broken);
    expect(result.passed).toBe(false);
    expect(result.diagnostics.some((d) => d.file === 'CMakeLists.txt' && d.severity === 'error')).toBe(true);
    expect(result.diagnostics.some((d) => d.file === 'urdf/amr_robot.urdf.xacro' && d.severity === 'error')).toBe(true);
  });
});
