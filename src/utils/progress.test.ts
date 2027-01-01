import { describe, expect, it } from 'vitest';
import { lessons, paths } from '../data/curriculum';
import { lessonsForPath, normalizeCompletedLessons, progressForPath } from './progress';

describe('learning path progress', () => {
  it('maps roadmap labels to actual lesson phases', () => {
    expect(lessonsForPath('Programming for Robotics', lessons).map((lesson) => lesson.id)).toContain('python');
    expect(lessonsForPath('Industrial Engineering', lessons).length).toBeGreaterThan(0);
    expect(lessonsForPath('Industrial Engineering', lessons).map((lesson) => lesson.id)).toContain('industrial-risk-review');
  });

  it('counts actual lessons, not aspirational roadmap counts', () => {
    const { total, done, percent, next } = progressForPath('Linux Fundamentals', lessons, []);
    expect(total).toBe(15);
    expect(done).toBe(0);
    expect(percent).toBe(0);
    expect(next?.id).toBe('linux-files');
  });

  it('ignores duplicate completions and chooses the first unfinished lesson', () => {
    const rosCore = lessonsForPath('ROS 2 Core', lessons);
    const progress = progressForPath('ROS 2 Core', lessons, ['ros-nodes', 'ros-nodes']);
    expect(progress).toMatchObject({ total: rosCore.length, done: 1, percent: Math.round((1 / rosCore.length) * 100), next: expect.objectContaining({ id: 'services' }) });
  });

  it('reports completed and empty paths accurately', () => {
    const rosCoreIds = lessonsForPath('ROS 2 Core', lessons).map((lesson) => lesson.id);
    expect(progressForPath('ROS 2 Core', lessons, rosCoreIds)).toMatchObject({ done: rosCoreIds.length, total: rosCoreIds.length, percent: 100, next: null });
    expect(progressForPath('Unknown Nonexistent Path', lessons, rosCoreIds)).toMatchObject({ done: 0, total: 0, percent: 0, next: null });
    expect(progress).toMatchObject({ total: 3, done: 1, percent: 33, next: expect.objectContaining({ id: 'services' }) });
  });

  it('reports completed and empty paths accurately', () => {
    const allIds = lessonsForPath('ROS 2 Core', lessons).map((lesson) => lesson.id);
    expect(progressForPath('ROS 2 Core', lessons, allIds)).toMatchObject({ done: 3, total: 3, percent: 100, next: null });
    expect(progressForPath('Empty fixture path', lessons, allIds)).toMatchObject({ done: 0, total: 0, percent: 0, next: null });
  });

  it('normalizes saved progress and preserves only valid unique IDs', () => {
    expect(normalizeCompletedLessons(['linux-files', 'linux-files', 'bad', 7, 'ros-nodes'], lessons)).toEqual(['linux-files', 'ros-nodes']);
    expect(normalizeCompletedLessons({ completed: ['linux-files'] }, lessons)).toEqual([]);
  });

  it('defines a valid progress range for each published learning path', () => {
    for (const path of paths) {
      const progress = progressForPath(path.name, lessons, lessons.map((lesson) => lesson.id));
      expect(progress.percent).toBeGreaterThanOrEqual(0);
      expect(progress.percent).toBeLessThanOrEqual(100);
      expect(progress.done).toBe(progress.total);
    }
  });
});
