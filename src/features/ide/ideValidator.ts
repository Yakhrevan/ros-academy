import type { IdeFile } from './workspaceTemplates';

export interface IdeDiagnostic {
  readonly file: string;
  readonly line: number;
  readonly severity: 'error' | 'warning' | 'info';
  readonly message: string;
}

export interface ColconCheckResult {
  readonly passed: boolean;
  readonly summary: string;
  readonly logLines: readonly string[];
  readonly diagnostics: readonly IdeDiagnostic[];
}

function findLine(content: string, needle: string): number {
  const lines = content.split('\n');
  const idx = lines.findIndex((l) => l.includes(needle));
  return idx >= 0 ? idx + 1 : 1;
}

/**
 * Deterministic static validator for ROS 2 package structure, C++/Python patterns, and URDF XML.
 * Runs in browser without claiming native colcon/gcc execution.
 */
export function validateIdeWorkspace(files: readonly IdeFile[]): ColconCheckResult {
  const diagnostics: IdeDiagnostic[] = [];
  const logLines: string[] = [
    '[browser-static-check] Tier: Browser Static Analysis (not native colcon/gcc)',
  ];

  const pkgXml = files.find((f) => f.path === 'package.xml');
  if (!pkgXml) {
    diagnostics.push({ file: 'package.xml', line: 1, severity: 'error', message: 'Missing package.xml manifest.' });
  } else {
    if (!pkgXml.content.includes('<name>')) {
      diagnostics.push({ file: 'package.xml', line: 1, severity: 'error', message: 'package.xml missing <name> tag.' });
    }
    if (!pkgXml.content.includes('format="3"')) {
      diagnostics.push({ file: 'package.xml', line: findLine(pkgXml.content, '<package'), severity: 'warning', message: 'Prefer ROS 2 REP-149 <package format="3">.' });
    }
  }

  const cmake = files.find((f) => f.path === 'CMakeLists.txt');
  if (!cmake) {
    diagnostics.push({ file: 'CMakeLists.txt', line: 1, severity: 'error', message: 'Missing CMakeLists.txt.' });
  } else {
    if (!cmake.content.includes('ament_package()')) {
      diagnostics.push({ file: 'CMakeLists.txt', line: cmake.content.split('\n').length, severity: 'error', message: 'CMakeLists.txt must call ament_package().' });
    }
    if (!cmake.content.includes('find_package(ament_cmake REQUIRED)')) {
      diagnostics.push({ file: 'CMakeLists.txt', line: 1, severity: 'error', message: 'Missing find_package(ament_cmake REQUIRED).' });
    }
  }

  for (const file of files) {
    if (file.language === 'cpp') {
      if (!file.content.includes('rclcpp::shutdown()')) {
        diagnostics.push({ file: file.path, line: 1, severity: 'warning', message: 'C++ node should call rclcpp::shutdown() on exit.' });
      }
      if (file.content.includes('using namespace std;') && !file.content.includes('chrono_literals')) {
        diagnostics.push({ file: file.path, line: findLine(file.content, 'using namespace std;'), severity: 'warning', message: 'Avoid broad using namespace std; in robotics headers/nodes.' });
      }
    }
    if (file.language === 'python') {
      if (file.content.includes('rclpy') && !file.content.includes('rclpy.shutdown()')) {
        diagnostics.push({ file: file.path, line: 1, severity: 'warning', message: 'Python rclpy node should call rclpy.shutdown().' });
      }
      if (file.path.endsWith('.launch.py') && !file.content.includes('generate_launch_description')) {
        diagnostics.push({ file: file.path, line: 1, severity: 'error', message: 'ROS 2 Python launch file must define generate_launch_description().' });
      }
    }
    if (file.path.endsWith('.urdf') || file.path.endsWith('.xacro')) {
      if (!file.content.includes('<robot')) {
        diagnostics.push({ file: file.path, line: 1, severity: 'error', message: 'URDF/Xacro file missing <robot> root element.' });
      }
      if (!file.content.includes('<link')) {
        diagnostics.push({ file: file.path, line: 1, severity: 'warning', message: 'URDF/Xacro file contains no <link> definitions.' });
      }
    }
  }

  const errors = diagnostics.filter((d) => d.severity === 'error');
  const warnings = diagnostics.filter((d) => d.severity === 'warning');

  logLines.push(`Checked ${files.length} workspace files.`);
  logLines.push(`Static diagnostics: ${errors.length} error(s), ${warnings.length} warning(s).`);
  if (errors.length === 0) {
    logLines.push('Manifest, CMake, node lifecycle, and URDF structure checks passed.');
    logLines.push('Note: Run `colcon build --symlink-install` in a native ROS 2 Humble/Jazzy container for binary compilation.');
  }

  return {
    passed: errors.length === 0,
    summary: errors.length === 0
      ? `Static check passed (${warnings.length} warning${warnings.length === 1 ? '' : 's'})`
      : `Static check failed (${errors.length} error${errors.length === 1 ? '' : 's'})`,
    logLines,
    diagnostics,
  };
}
