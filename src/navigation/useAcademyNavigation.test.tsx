// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useAcademyNavigation } from './useAcademyNavigation';

beforeEach(() => { window.location.hash = ''; });
afterEach(() => { cleanup(); window.location.hash = ''; });

describe('academy navigation', () => {
  it('supports direct links and updates browser history through hash routes', () => {
    window.location.hash = '#/lesson/ros-nodes';
    const { result } = renderHook(() => useAcademyNavigation());
    expect(result.current.route).toEqual({ page: 'lesson', lessonId: 'ros-nodes' });
    act(() => result.current.navigate({ page: 'path', pathName: 'Programming' }));
    expect(window.location.hash).toBe('#/paths/programming-for-robotics');
    expect(result.current.route).toEqual({ page: 'path', pathName: 'Programming for Robotics' });
    act(() => { window.location.hash = '#/games/match-concept'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect(result.current.route).toEqual({ page: 'challenge', challengeId: 'match-concept' });
  });

  it('safely falls back to dashboard for a stale bookmark', () => {
    window.location.hash = '#/lesson/deleted-lesson';
    const { result } = renderHook(() => useAcademyNavigation());
    expect(result.current.route).toEqual({ page: 'dashboard' });
  });
});
