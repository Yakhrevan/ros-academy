import { describe, expect, it } from 'vitest';
import { lessons, paths } from './curriculum';
import { professionalLessons } from './professionalCurriculum';
import { lessonsForPath, normalizeCompletedLessons } from '../utils/progress';

describe('professional curriculum publication', () => {
  it('adds 20 lessons to all eight published paths without orphaning any lesson', () => {
    const sequences = paths.map(({ name }) => lessonsForPath(name, lessons));
    expect(sequences.map((sequence) => sequence.length)).toEqual([15, 4, 3, 3, 4, 6, 4, 3]);
    expect(sequences.flat()).toHaveLength(42);
    expect(new Set(lessons.map(({ id }) => id)).size).toBe(42);
  });

  it.each(professionalLessons)('publishes a complete practice contract for $id', (lesson) => {
    expect(lesson.objectives).toHaveLength(3);
    expect(lesson.example).toContain('\n');
    expect(lesson.output.length).toBeGreaterThan(20);
    expect(lesson.options[lesson.answer]).toBeTruthy();
    expect(new Set(lesson.options).size).toBe(lesson.options.length);
    expect(lesson.practice).toBeTruthy();
    expect(lesson.practice!.task.length).toBeGreaterThan(35);
    expect(lesson.practice!.evidence.length).toBeGreaterThan(35);
    expect(new URL(lesson.practice!.reference.url).protocol).toBe('https:');
  });

  it('preserves existing persisted completion ids', () => {
    const saved = ['linux-files', 'ros-nodes', 'qos', 'embedded', 'nav2'];
    expect(normalizeCompletedLessons(saved, lessons)).toEqual(saved);
  });
});
