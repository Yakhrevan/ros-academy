import { useCallback, useEffect, useState } from 'react';
import { appendAssessment, ASSESSMENT_STORAGE_KEY, emptyAssessment, normalizeAssessment } from '../utils/assessment';
import type { AssessmentState, NewAttempt } from '../utils/assessment';

function loadAssessment(): AssessmentState {
  try {
    const saved = window.localStorage.getItem(ASSESSMENT_STORAGE_KEY);
    return saved ? normalizeAssessment(JSON.parse(saved)) : emptyAssessment();
  } catch {
    return emptyAssessment();
  }
}

export function useAssessmentHistory() {
  const [assessment, setAssessment] = useState<AssessmentState>(loadAssessment);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try { window.localStorage.setItem(ASSESSMENT_STORAGE_KEY, JSON.stringify(assessment)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [assessment]);

  const recordAttempt = useCallback((input: NewAttempt) => {
    const attempt = { ...input, id: crypto.randomUUID?.() ?? `${Date.now()}:${Math.random().toString(36).slice(2)}`, at: Date.now() };
    setAssessment((previous) => appendAssessment(previous, attempt));
  }, []);

  return { assessment, recordAttempt, storageError };
}
