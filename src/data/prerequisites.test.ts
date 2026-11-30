import { describe, expect, it } from 'vitest';
import { lessons } from './curriculum';
import { lessonPrerequisites, nextRecommended, prerequisitesFor, readinessFor } from './prerequisites';

describe('editorial prerequisite roadmap', () => {
  it('references existing lessons without self-dependencies, duplicates or dependency cycles', () => {
    const known = new Set(lessons.map((lesson) => lesson.id));
    for (const [id, required] of Object.entries(lessonPrerequisites)) {
      expect(known.has(id)).toBe(true);
      expect(new Set(required).size).toBe(required.length);
      for (const dependency of required) { expect(known.has(dependency)).toBe(true); expect(dependency).not.toBe(id); }
    }
    const visiting = new Set<string>();
    const visited = new Set<string>();
    function visit(id: string) {
      expect(visiting.has(id)).toBe(false);
      if (visited.has(id)) return;
      visiting.add(id);
      for (const parent of lessonPrerequisites[id] ?? []) visit(parent);
      visiting.delete(id);
      visited.add(id);
    }
    for (const lesson of lessons) visit(lesson.id);
  });

  it('shows cross-path dependencies as advisory, not as automatic completion', () => {
    expect(prerequisitesFor('services').map((lesson) => lesson.id)).toEqual(['ros-nodes']);
    expect(readinessFor('services', []).missing.map((lesson) => lesson.id)).toEqual(['ros-nodes']);
    expect(readinessFor('services', ['ros-nodes']).ready).toBe(true);
    expect(readinessFor('linux-files', []).ready).toBe(true);
    expect(readinessFor('unknown', []).required).toEqual([]);
  });

  it('recommends unfinished lessons with satisfied preparation first', () => {
    const selected = lessons.filter((lesson) => ['services', 'ros-nodes', 'linux-files'].includes(lesson.id));
    expect(nextRecommended(selected, [])?.id).toBe('linux-files');
    expect(nextRecommended(selected, ['linux-files'])?.id).toBe('ros-nodes');
    expect(nextRecommended(selected, ['linux-files', 'ros-nodes'])?.id).toBe('services');
    expect(nextRecommended(selected, selected.map((lesson) => lesson.id))).toBeNull();
  });
});
