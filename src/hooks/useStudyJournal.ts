import { useEffect, useState } from 'react';
import { lessons } from '../data/curriculum';
import { changeNote, normalizeStudyState, STUDY_STORAGE_KEY, toggleBookmark, toggleCheckpoint } from '../utils/studyProgress';
import type { CheckpointId, StudyState } from '../utils/studyProgress';

function readSaved(): StudyState {
  try { return normalizeStudyState(JSON.parse(window.localStorage.getItem(STUDY_STORAGE_KEY) ?? '{}'), lessons); }
  catch { return {}; }
}

export function useStudyJournal() {
  const [study, setStudy] = useState<StudyState>(readSaved);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try { window.localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(study)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [study]);

  return {
    study,
    storageError,
    setNote: (lessonId: string, note: string) => setStudy((state) => changeNote(state, lessonId, note)),
    toggleBookmark: (lessonId: string) => setStudy((state) => toggleBookmark(state, lessonId)),
    toggleCheckpoint: (lessonId: string, checkpoint: CheckpointId) => setStudy((state) => toggleCheckpoint(state, lessonId, checkpoint)),
  };
}
