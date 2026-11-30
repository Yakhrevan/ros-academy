// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useStudyJournal } from './useStudyJournal';
import { STUDY_STORAGE_KEY } from '../utils/studyProgress';

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe('study state persistence', () => {
  it('saves note, bookmark and checkpoint together and restores after remount', () => {
    const first = renderHook(useStudyJournal);
    act(() => first.result.current.setNote('ros-nodes', 'My local note'));
    act(() => first.result.current.toggleBookmark('ros-nodes'));
    act(() => first.result.current.toggleCheckpoint('ros-nodes', 'practice'));
    first.unmount();
    const next = renderHook(useStudyJournal);
    expect(next.result.current.study['ros-nodes']).toEqual({ note: 'My local note', bookmarked: true, checkpoints: ['practice'] });
    expect(JSON.parse(window.localStorage.getItem(STUDY_STORAGE_KEY)!)).toEqual(next.result.current.study);
  });

  it('handles corrupted saved data without interfering with the existing progress key', () => {
    window.localStorage.setItem(STUDY_STORAGE_KEY, 'not-json');
    window.localStorage.setItem('ros-academy:dashboard-progress', '{"completed":["ros-nodes"],"xp":20}');
    const { result } = renderHook(useStudyJournal);
    expect(result.current.study).toEqual({});
    expect(window.localStorage.getItem('ros-academy:dashboard-progress')).toContain('ros-nodes');
  });
});
