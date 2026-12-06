import { describe, expect, it } from 'vitest';
import { challenges } from '../data/challenges';
import { lessons, paths } from '../data/curriculum';
import { projects } from '../data/projects';
import { labs } from '../simulators/practicalLabs';
import { canonicalPathName, pathSlug, routeFromHash, routeToHash } from './routes';

describe('shareable academy hash navigation', () => {
  it('round-trips every curriculum path and valid lesson', () => {
    for (const path of paths) {
      expect(routeFromHash(routeToHash({ page: 'path', pathName: path.name }))).toEqual({ page: 'path', pathName: path.name });
      expect(pathSlug(path.name)).toMatch(/^[a-z0-9-]+$/);
    }
    for (const lesson of lessons) expect(routeFromHash(routeToHash({ page: 'lesson', lessonId: lesson.id }))).toEqual({ page: 'lesson', lessonId: lesson.id });
    expect(canonicalPathName('Programming')).toBe('Programming for Robotics');
    expect(routeFromHash(routeToHash({ page: 'path', pathName: 'Industrial Robotics' }))).toEqual({ page: 'path', pathName: 'Industrial Engineering' });
  });

  it('round-trips every challenge and workshop project', () => {
    for (const challenge of challenges) expect(routeFromHash(routeToHash({ page: 'challenge', challengeId: challenge.id }))).toEqual({ page: 'challenge', challengeId: challenge.id });
    for (const project of projects) expect(routeFromHash(routeToHash({ page: 'project', projectId: project.id }))).toEqual({ page: 'project', projectId: project.id });
  });

  it('round-trips practical lab routes and rejects unknown IDs', () => {
    for (const lab of labs) expect(routeFromHash(routeToHash({ page: 'lab', labId: lab.id }))).toEqual({ page: 'lab', labId: lab.id });
    expect(routeFromHash('#/labs/unknown')).toEqual({ page: 'dashboard' });
    expect(routeFromHash('#/labs/%ZZ')).toEqual({ page: 'dashboard' });
  });

  it('handles base routes, unknown IDs, malformed encodings and extra path segments safely', () => {
    for (const page of ['dashboard', 'paths', 'study', 'mastery', 'labs', 'workspace', 'ros', 'games', 'projects'] as const) expect(routeFromHash(routeToHash({ page }))).toEqual({ page });
    expect(routeFromHash('')).toEqual({ page: 'dashboard' });
    expect(routeFromHash('#/lesson/no-such-lesson')).toEqual({ page: 'dashboard' });
    expect(routeFromHash('#/lesson/%ZZ')).toEqual({ page: 'dashboard' });
    expect(routeFromHash('#/lesson/ros-nodes/unexpected')).toEqual({ page: 'dashboard' });
  });
});
