// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useLearningCoach } from './useLearningCoach';
import { COACH_KEY } from '../utils/learningCoach';

afterEach(() => { cleanup(); localStorage.clear(); });

describe('learning coach storage', () => {
  it('restores the selected goal and preserves legacy progress without writing it', () => {
    const legacy = 'ros-academy:dashboard-progress';
    localStorage.setItem(legacy, '{"completed":["ros-nodes"],"xp":20}');
    const { result, unmount } = renderHook(() => useLearningCoach());
    act(() => result.current.setGoal('comms'));
    act(() => result.current.submit('endpoint-trace', 1, false));
    expect(JSON.parse(localStorage.getItem(COACH_KEY)!)).toMatchObject({ goal: 'comms', results: [{ caseId: 'endpoint-trace', choice: 1, hinted: false }] });
    expect(localStorage.getItem(legacy)).toBe('{"completed":["ros-nodes"],"xp":20}');
    unmount();
    const { result: restored } = renderHook(() => useLearningCoach());
    expect(restored.current.state.goal).toBe('comms');
    expect(restored.current.state.results).toHaveLength(1);
  });

  it('warns without overwriting an unsupported envelope', () => {
    const original = '{"version":2,"results":[]}';
    localStorage.setItem(COACH_KEY, original);
    const { result } = renderHook(() => useLearningCoach());
    act(() => result.current.submit('startup-trace', 2, false));
    expect(result.current.error).toBe(true);
    expect(result.current.state.results).toHaveLength(1);
    expect(localStorage.getItem(COACH_KEY)).toBe(original);
  });
});
