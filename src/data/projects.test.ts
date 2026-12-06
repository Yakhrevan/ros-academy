import { describe, expect, it } from 'vitest';
import { projects } from './projects';
import { lessons } from './curriculum';

describe('project roadmaps', () => {
  it('keeps all four original workshop projects with actionable steps', () => {
    expect(projects.slice(0, 4).map((project) => project.title)).toEqual([
      'Differential-drive robot', 'Warehouse AMR', 'Embedded motor bridge', 'Drone telemetry pipeline',
    ]);
    expect(projects).toHaveLength(11);
    expect(new Set(projects.map(p => p.id)).size).toBe(11);
    for (const project of projects) {
      expect(project.steps).toHaveLength(3);
      expect(new Set(project.steps.map((step) => step.id)).size).toBe(3);
      for (const step of project.steps) {
        expect(step.goal.length).toBeGreaterThan(30);
        expect(step.expectedEvidence.length).toBeGreaterThan(20);
        expect(step.inspectCommands.length).toBeGreaterThan(0);
      }
      for (const lessonId of project.prerequisites) expect(lessons.some((lesson) => lesson.id === lessonId)).toBe(true);
    }
  });
});
