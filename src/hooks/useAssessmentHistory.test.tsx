// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useAssessmentHistory } from './useAssessmentHistory';
import { ASSESSMENT_STORAGE_KEY } from '../utils/assessment';

beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('useAssessmentHistory', () => {
  it('persists a graded answer and rehydrates in another mount', () => {
    const first = renderHook(useAssessmentHistory);
    act(() => first.result.current.recordAttempt({ kind: 'lesson', targetId: 'ros-nodes', checkId: 'quiz', choice: 1, correct: true }));
    expect(first.result.current.assessment.attempts).toHaveLength(1);
    first.unmount();
    const next = renderHook(useAssessmentHistory);
    expect(next.result.current.assessment.attempts).toHaveLength(1);
    expect(next.result.current.assessment.attempts[0].targetId).toBe('ros-nodes');
    expect(next.result.current.storageError).toBe(false);
  });

  it('ignores invalid saved JSON and refuses to add a forged answer', () => {
    window.localStorage.setItem(ASSESSMENT_STORAGE_KEY, '{');
    const { result } = renderHook(useAssessmentHistory);
    expect(result.current.assessment.attempts).toHaveLength(0);
    act(() => result.current.recordAttempt({ kind: 'lesson', targetId: 'ros-nodes', checkId: 'quiz', choice: 0, correct: true }));
    expect(result.current.assessment.attempts).toHaveLength(0);
  });

  it('keeps session attempts and reports failure when browser storage is denied', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied'); });
    const { result } = renderHook(useAssessmentHistory);
    act(() => result.current.recordAttempt({ kind: 'lesson', targetId: 'ros-nodes', checkId: 'quiz', choice: 1, correct: true }));
    expect(result.current.assessment.attempts).toHaveLength(1);
    expect(result.current.storageError).toBe(true);
  });
});
