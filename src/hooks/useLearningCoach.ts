import { useEffect, useState } from 'react';
import { COACH_KEY, appendCoach, emptyCoach, normalizeCoach } from '../utils/learningCoach';
import type { CoachState } from '../utils/learningCoach';

export function useLearningCoach() {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(COACH_KEY);
      if (raw === null) return { state: emptyCoach(), error: false, writable: true };
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !('version' in parsed) || parsed.version !== 1 ||
          !('results' in parsed) || !Array.isArray(parsed.results)) {
        return { state: emptyCoach(), error: true, writable: false };
      }
      return { state: normalizeCoach(parsed), error: false, writable: true };
    } catch {
      return { state: emptyCoach(), error: true, writable: false };
    }
  });
  const [state, setState] = useState(initial.state);
  const [error, setError] = useState(initial.error);
  useEffect(() => {
    if (!initial.writable || state === initial.state) return;
    try { localStorage.setItem(COACH_KEY, JSON.stringify(state)); setError(false); }
    catch { setError(true); }
  }, [initial, state]);
  return { state, error,
    setGoal: (goal: CoachState['goal']) => setState((prior) => prior.goal === goal ? prior : { ...prior, goal }),
    submit: (caseId: string, choice: number, hinted: boolean) => {
      const at = Date.now();
      setState((prior) => appendCoach(prior, { caseId, choice, hinted, at }, at));
    },
  };
}
