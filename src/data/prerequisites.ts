import { lessons } from './curriculum';
import type { Lesson } from '../types/lesson';

/** Editorial suggestions only. Learners may open lessons in any order. */
export const lessonPrerequisites: Record<string, readonly string[]> = {
  'linux-process': ['linux-files'],
  'linux-permissions': ['linux-files'],
  'linux-shell': ['linux-files'],
  'linux-packages': ['linux-shell'],
  'linux-network': ['linux-files'],
  'linux-storage': ['linux-process'],
  'linux-uptime': ['linux-process'],
  'linux-boot-process': ['linux-process', 'linux-packages'],
  'linux-firmware-boot': ['linux-boot-process'],
  'linux-hardware-interfaces': ['linux-network'],
  'linux-search': ['linux-files'],
  'linux-pipelines': ['linux-shell', 'linux-search'],
  'linux-process-state': ['linux-process'],
  'linux-env-ros': ['linux-shell', 'linux-packages'],
  python: ['linux-files'],
  'ros-nodes': ['python', 'linux-env-ros'],
  services: ['ros-nodes'],
  qos: ['ros-nodes'],
  tf2: ['ros-nodes'],
  nav2: ['tf2', 'ros-nodes'],
  embedded: ['linux-hardware-interfaces', 'ros-nodes'],
  'git-review': ['linux-files', 'linux-shell'],
  'python-validation': ['python'],
  'cpp-boundaries': ['linux-shell'],
  'ros-package-launch': ['ros-nodes', 'services', 'linux-env-ros'],
  'dds-endpoints': ['qos'],
  'ros-executors': ['services', 'dds-endpoints'],
  'robot-math-frames': ['tf2'],
  'robot-motion-models': ['robot-math-frames'],
  'urdf-model-checks': ['tf2', 'robot-math-frames'],
  'sensor-fusion': ['robot-motion-models', 'tf2'],
  'slam-loop-closure': ['nav2', 'sensor-fusion'],
  'nav2-debug-order': ['nav2', 'slam-loop-closure'],
  'moveit-scene': ['urdf-model-checks', 'services'],
  'embedded-telemetry': ['embedded', 'python-validation'],
  'control-pid-limits': ['embedded', 'robot-motion-models'],
  'ros2-control-interfaces': ['embedded', 'urdf-model-checks', 'control-pid-limits'],
  'vision-calibration': ['robot-math-frames', 'python-validation'],
  'industrial-operation': ['services', 'embedded-telemetry'],
  'industrial-risk-review': ['industrial-operation'],
  'robot-release-evidence': ['git-review', 'ros-package-launch', 'industrial-risk-review'],
};

export function prerequisitesFor(lessonId: string, catalogue: readonly Lesson[] = lessons): Lesson[] {
  const byId = new Map(catalogue.map((lesson) => [lesson.id, lesson]));
  return (lessonPrerequisites[lessonId] ?? []).flatMap((id) => {
    const found = byId.get(id);
    return found ? [found] : [];
  });
}

export function readinessFor(lessonId: string, completed: readonly string[], catalogue: readonly Lesson[] = lessons) {
  const done = new Set(completed);
  const required = prerequisitesFor(lessonId, catalogue);
  const missing = required.filter((lesson) => !done.has(lesson.id));
  return { required, missing, ready: missing.length === 0 };
}

export function nextRecommended(catalogue: readonly Lesson[], completed: readonly string[]): Lesson | null {
  const done = new Set(completed);
  const unfinished = catalogue.filter((lesson) => !done.has(lesson.id));
  return unfinished.find((lesson) => readinessFor(lesson.id, completed, catalogue).ready) ?? unfinished[0] ?? null;
}
