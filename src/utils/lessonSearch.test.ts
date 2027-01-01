import { describe, expect, it } from 'vitest';
import { lessons } from '../data/curriculum';
import { searchLessons } from './lessonSearch';

describe('lesson explorer filters', () => {
  it('matches multi-word queries across concepts and learning objectives', () => {
    expect(searchLessons(lessons, [], { query: 'ROS 2' }).length).toBeGreaterThan(0);
    expect(searchLessons(lessons, [], { query: '  lidar   networking ' }).every((lesson) => lesson.title.length > 0)).toBe(true);
  });

  it('filters by roadmap path, actual phase, difficulty and completion', () => {
    expect(searchLessons(lessons, [], { query: '', pathName: 'Programming for Robotics' }).map((lesson) => lesson.id)).toContain('python');
    expect(searchLessons(lessons, ['ros-nodes'], { query: '', pathName: 'ROS 2 Core', incompleteOnly: true }).map((lesson) => lesson.id)).toContain('services');
    expect(searchLessons(lessons, [], { query: '', pathName: 'Programming for Robotics' }).map((lesson) => lesson.id)).toEqual(['python', 'git-review', 'python-validation', 'cpp-boundaries']);
    expect(searchLessons(lessons, ['ros-nodes'], { query: '', pathName: 'ROS 2 Core', incompleteOnly: true }).map((lesson) => lesson.id)).toEqual(['services', 'ros-package-launch']);
    expect(searchLessons(lessons, [], { query: '', level: 'Advanced' }).every((lesson) => lesson.level === 'Advanced')).toBe(true);
  });

  it('never returns unknown lessons and supports empty results', () => {
    expect(searchLessons(lessons, [], { query: 'no-such-course-xy12' })).toEqual([]);
    expect(searchLessons(lessons, [], { query: 'nonexistent-filter-xyz', pathName: 'Industrial Engineering' })).toEqual([]);
    expect(searchLessons(lessons, [], { query: 'zzyzx', pathName: 'Industrial Engineering' })).toEqual([]);
  });
});
