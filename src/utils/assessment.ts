import { challenges } from '../data/challenges';
import { commandLessons } from '../data/commandLessons';
import { lessons } from '../data/curriculum';
import { linuxCheckFor } from '../data/linuxChecks';

export const ASSESSMENT_STORAGE_KEY = 'ros-academy:assessment-v1';
export const ASSESSMENT_HISTORY_LIMIT = 400;
export const ASSESSMENT_VERSION = 1;

export type AssessmentAttempt = {
  id: string;
  kind: 'lesson' | 'challenge';
  targetId: string;
  checkId: string;
  choice: number | null;
  correct: boolean;
  at: number;
};
export type NewAttempt = Pick<AssessmentAttempt, 'kind' | 'targetId' | 'checkId' | 'choice' | 'correct'>;
export type AssessmentState = { version: 1; attempts: AssessmentAttempt[] };
export type EvidenceStatus = 'unassessed' | 'needs-review' | 'building' | 'on-track';
export type LessonEvidence = {
  lessonId: string;
  status: EvidenceStatus;
  attempts: number;
  correct: number;
  lastAttempt: AssessmentAttempt | null;
  checksPassed: number;
  checksTotal: number;
};

export function emptyAssessment(): AssessmentState {
  return { version: 1, attempts: [] };
}

function activeLinuxSteps(lessonId: string): string[] {
  return (commandLessons[lessonId]?.steps ?? [])
    .filter((step) => !['cd-ros2-ws', 'pwd-verify', 'cd-parent'].includes(step.id))
    .map((step) => step.id);
}

export function validAttempt(input: unknown, now = Date.now()): input is AssessmentAttempt {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const item = input as Partial<AssessmentAttempt>;
  if (typeof item.id !== 'string' || !/^[\w:-]{1,100}$/.test(item.id) ||
      typeof item.at !== 'number' || !Number.isSafeInteger(item.at) ||
      item.at < 1577836800000 || item.at > now + 300000 || typeof item.correct !== 'boolean') return false;
  if (item.kind === 'lesson') {
    const lesson = lessons.find((entry) => entry.id === item.targetId);
    if (!lesson) return false;
    if (lesson.phase === 'Linux Fundamentals') {
      return typeof item.checkId === 'string' && activeLinuxSteps(lesson.id).includes(item.checkId) &&
        typeof item.choice === 'number' && Number.isInteger(item.choice) && item.choice >= 0 && item.choice < 3 &&
        item.correct === (item.choice === linuxCheckFor(item.checkId).correct);
    }
    return item.checkId === 'quiz' && typeof item.choice === 'number' &&
      Number.isInteger(item.choice) && item.choice >= 0 && item.choice < lesson.options.length &&
      item.correct === (item.choice === lesson.answer);
  }
  if (item.kind === 'challenge') {
    const challenge = challenges.find((entry) => entry.id === item.targetId);
    if (!challenge || item.checkId !== 'challenge') return false;
    if (challenge.kind === 'command') return item.choice === null;
    return typeof item.choice === 'number' && Number.isInteger(item.choice) &&
      item.choice >= 0 && item.choice < (challenge.options?.length ?? 0) &&
      item.correct === (item.choice === challenge.correctIndex);
  }
  return false;
}

export function normalizeAssessment(raw: unknown, now = Date.now()): AssessmentState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyAssessment();
  const stored = raw as { version?: unknown; attempts?: unknown };
  if (stored.version !== ASSESSMENT_VERSION || !Array.isArray(stored.attempts)) return emptyAssessment();
  const ids = new Set<string>();
  const attempts = stored.attempts.slice(-5000).filter((entry): entry is AssessmentAttempt => {
    if (!validAttempt(entry, now) || ids.has(entry.id)) return false;
    ids.add(entry.id);
    return true;
  }).map((entry) => ({ id: entry.id, kind: entry.kind, targetId: entry.targetId,
    checkId: entry.checkId, choice: entry.choice, correct: entry.correct, at: entry.at }));
  return { version: 1, attempts: attempts.slice(-ASSESSMENT_HISTORY_LIMIT) };
}

export function appendAssessment(state: AssessmentState, input: AssessmentAttempt): AssessmentState {
  if (!validAttempt(input) || state.attempts.some((entry) => entry.id === input.id)) return state;
  return { version: 1, attempts: [...state.attempts, input].slice(-ASSESSMENT_HISTORY_LIMIT) };
}

export function lessonEvidence(attempts: readonly AssessmentAttempt[], lessonId: string): LessonEvidence {
  const relevant = attempts.filter((attempt) => attempt.kind === 'lesson' && attempt.targetId === lessonId);
  const latestChecks = new Map<string, AssessmentAttempt>();
  for (const attempt of relevant) latestChecks.set(attempt.checkId, attempt);
  const lastAttempt = relevant[relevant.length - 1] ?? null;
  const lesson = lessons.find((entry) => entry.id === lessonId);
  const linux = lesson?.phase === 'Linux Fundamentals';
  const checksTotal = linux ? activeLinuxSteps(lessonId).length : 1;
  const checksPassed = [...latestChecks.values()].filter((attempt) => attempt.correct).length;
  let status: EvidenceStatus = 'unassessed';
  if (relevant.length) {
    if ([...latestChecks.values()].some((attempt) => !attempt.correct)) status = 'needs-review';
    else if (linux ? checksTotal > 0 && checksPassed === checksTotal
      : relevant.length >= 2 && relevant.slice(-2).every((attempt) => attempt.correct)) status = 'on-track';
    else status = 'building';
  }
  return { lessonId, status, attempts: relevant.length,
    correct: relevant.filter((attempt) => attempt.correct).length, lastAttempt, checksPassed, checksTotal };
}

export function assessmentOverview(attempts: readonly AssessmentAttempt[]) {
  const evidence = lessons.map((lesson) => lessonEvidence(attempts, lesson.id));
  const lessonAttempts = attempts.filter((attempt) => attempt.kind === 'lesson');
  const challengeAttempts = attempts.filter((attempt) => attempt.kind === 'challenge');
  return {
    evidence,
    assessed: evidence.filter((item) => item.status !== 'unassessed').length,
    onTrack: evidence.filter((item) => item.status === 'on-track').length,
    needsReview: evidence.filter((item) => item.status === 'needs-review').length,
    lessonAttempts: lessonAttempts.length,
    challengeAttempts: challengeAttempts.length,
    lessonAccuracy: lessonAttempts.length ? Math.round(100 * lessonAttempts.filter((item) => item.correct).length / lessonAttempts.length) : null,
    challengeAccuracy: challengeAttempts.length ? Math.round(100 * challengeAttempts.filter((item) => item.correct).length / challengeAttempts.length) : null,
  };
}

export function revisionCandidates(attempts: readonly AssessmentAttempt[], completed: readonly string[], limit = 5): LessonEvidence[] {
  const overview = assessmentOverview(attempts);
  const lastTime = (item: LessonEvidence) => item.lastAttempt?.at ?? 0;
  const review = overview.evidence.filter((item) => item.status === 'needs-review').sort((a, b) => lastTime(b) - lastTime(a));
  const building = overview.evidence.filter((item) => item.status === 'building').sort((a, b) => lastTime(b) - lastTime(a));
  const incomplete = overview.evidence.filter((item) => item.status === 'unassessed' && !completed.includes(item.lessonId));
  const completedButUnassessed = overview.evidence.filter((item) => item.status === 'unassessed' && completed.includes(item.lessonId));
  return [...review, ...building, ...incomplete, ...completedButUnassessed].slice(0, Math.max(0, limit));
}
