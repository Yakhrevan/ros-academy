import type { Lesson } from '../types/lesson';

export const STUDY_STORAGE_KEY = 'ros-academy:study-v1';
export const checkpointIds = ['understand', 'practice', 'reflect'] as const;
export type CheckpointId = (typeof checkpointIds)[number];
export type StudyRecord = { note: string; bookmarked: boolean; checkpoints: CheckpointId[] };
export type StudyState = Record<string, StudyRecord>;

const blank: Readonly<StudyRecord> = { note: '', bookmarked: false, checkpoints: [] };
const validCheckpoints = new Set<string>(checkpointIds);

export function studyRecord(state: StudyState, id: string): Readonly<StudyRecord> {
  return state[id] ?? blank;
}

export function normalizeStudyState(raw: unknown, catalogue: readonly Lesson[]): StudyState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>;
  const result: StudyState = {};
  for (const lesson of catalogue) {
    const entry = source[lesson.id];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const item = entry as Record<string, unknown>;
    const note = typeof item.note === 'string' ? item.note.slice(0, 3000) : '';
    const bookmarked = item.bookmarked === true;
    const checkpoints = Array.isArray(item.checkpoints)
      ? [...new Set(item.checkpoints.filter((id): id is CheckpointId => typeof id === 'string' && validCheckpoints.has(id)))]
      : [];
    if (note || bookmarked || checkpoints.length) result[lesson.id] = { note, bookmarked, checkpoints };
  }
  return result;
}

export function changeNote(state: StudyState, lessonId: string, note: string): StudyState {
  const current = studyRecord(state, lessonId);
  return { ...state, [lessonId]: { ...current, note: note.slice(0, 3000) } };
}

export function toggleBookmark(state: StudyState, lessonId: string): StudyState {
  const current = studyRecord(state, lessonId);
  return { ...state, [lessonId]: { ...current, bookmarked: !current.bookmarked } };
}

export function toggleCheckpoint(state: StudyState, lessonId: string, checkpoint: CheckpointId): StudyState {
  const current = studyRecord(state, lessonId);
  const checkpoints = current.checkpoints.includes(checkpoint)
    ? current.checkpoints.filter((id) => id !== checkpoint)
    : [...current.checkpoints, checkpoint];
  return { ...state, [lessonId]: { ...current, checkpoints } };
}

export function studySummary(catalogue: readonly Lesson[], completed: readonly string[], state: StudyState) {
  const entries = catalogue.map((lesson) => studyRecord(state, lesson.id));
  const known = new Set(catalogue.map((lesson) => lesson.id));
  return {
    lessons: catalogue.length,
    completed: new Set(completed.filter((id) => known.has(id))).size,
    bookmarks: entries.filter((entry) => entry.bookmarked).length,
    notes: entries.filter((entry) => entry.note.trim()).length,
    checkpoints: entries.reduce((sum, entry) => sum + entry.checkpoints.length, 0),
    totalCheckpoints: catalogue.length * checkpointIds.length,
  };
}
