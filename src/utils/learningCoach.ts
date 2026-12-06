import { coachCases, skills } from '../data/learningCoach';
import type { CoachCase } from '../data/learningCoach';
import { lessons } from '../data/curriculum';
import { readinessFor } from '../data/prerequisites';
import { assessmentOverview } from './assessment';
import type { AssessmentAttempt } from './assessment';

export const COACH_KEY = 'ros-academy:coach-v1';
export const COACH_LIMIT = 200;
const DAY = 86400000;
type SkillId = typeof skills[number]['id'];
export type CoachResult = { caseId: string; choice: number; hinted: boolean; at: number };
export type CoachState = { version: 1; goal: SkillId; results: CoachResult[] };
const casesById = new Map(coachCases.map((item) => [item.id, item]));

export const emptyCoach = (): CoachState => ({ version: 1, goal: skills[0].id, results: [] });

export function normalizeCoach(raw: unknown, now = Date.now()): CoachState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyCoach();
  const value = raw as Partial<CoachState>;
  if (value.version !== 1) return emptyCoach();
  const goal = skills.find((skill) => skill.id === value.goal)?.id ?? skills[0].id;
  const results = Array.isArray(value.results) ? value.results.slice(-COACH_LIMIT).flatMap((entry) => {
    if (!entry || typeof entry !== 'object') return [];
    const item = casesById.get(entry.caseId);
    if (!item || !Number.isInteger(entry.choice) || entry.choice < 0 || entry.choice >= item.options.length ||
        typeof entry.hinted !== 'boolean' || !Number.isSafeInteger(entry.at) || entry.at < 1577836800000 || entry.at > now + 300000) return [];
    return [{ caseId: item.id, choice: entry.choice, hinted: entry.hinted, at: entry.at }];
  }) : [];
  return { version: 1, goal, results };
}

export function appendCoach(state: CoachState, result: CoachResult, now?: number): CoachState {
  return normalizeCoach({ ...state, results: [...state.results, result] }, now);
}

export function isCorrect(result: CoachResult): boolean {
  return casesById.get(result.caseId)?.answer === result.choice;
}

function latestByCase(results: readonly CoachResult[]) {
  const latest = new Map<string, CoachResult>();
  for (const result of results) {
    const previous = latest.get(result.caseId);
    if (!previous || previous.at <= result.at) latest.set(result.caseId, result);
  }
  return latest;
}

export function coachOverview(
  state: CoachState,
  lessonAttempts: readonly AssessmentAttempt[],
  completed: readonly string[],
  now = Date.now(),
) {
  const goal = skills.find((skill) => skill.id === state.goal) ?? skills[0];
  const done = new Set(completed);
  const latest = latestByCase(state.results);
  const lessonEvidence = new Map(assessmentOverview(lessonAttempts).evidence.map((entry) => [entry.lessonId, entry]));
  const goalLessons = goal.lessons.flatMap((id) => lessons.filter((lesson) => lesson.id === id));
  const weakLessons = goalLessons.filter((lesson) => lessonEvidence.get(lesson.id)?.status === 'needs-review').map((lesson) => ({
    lesson,
    review: readinessFor(lesson.id, completed).missing[0] ?? lesson,
  }));
  const goalCases = coachCases.filter((item) => item.skill === goal.id);
  const tagged = goalCases.map((item) => ({ item, last: latest.get(item.id) }));
  const missed = tagged.filter(({ last }) => last && !isCorrect(last));
  const failed = missed[0]?.item;
  const review = tagged.filter(({ last }) => last && (!isCorrect(last) || last.hinted || now - last.at >= 3 * DAY));
  const untried = tagged.find(({ last }) => !last)?.item;
  const ready = goalLessons.find((lesson) => !done.has(lesson.id) && readinessFor(lesson.id, completed).ready);
  const blocked = goalLessons.find((lesson) => !done.has(lesson.id));
  const prep = blocked ? readinessFor(blocked.id, completed).missing[0] : undefined;
  const recommendation = failed ? { kind: 'case' as const, item: failed, reason: 'Revisit a missed case in your selected pathway.' }
    : weakLessons.length ? { kind: 'lesson' as const, lesson: weakLessons[0].review, reason: weakLessons[0].review.id === weakLessons[0].lesson.id
      ? 'A submitted lesson check in this pathway needs review.' : 'Review the suggested prerequisite before the missed lesson check.' }
    : untried ? { kind: 'case' as const, item: untried, reason: 'Collect your first evidence for this case.' }
    : review.length ? { kind: 'case' as const, item: review[0].item, reason: 'Retry independently or revisit after three days.' }
    : ready || prep ? { kind: 'lesson' as const, lesson: (ready ?? prep)!, reason: ready ? 'Continue with an unfinished lesson that has the suggested preparation.' : 'Start with the suggested preparation.' }
    : { kind: 'project' as const, reason: 'Apply your knowledge to the pathway project.' };
  const caseMetrics = (kind: CoachCase['kind']) => {
    const catalogue = coachCases.filter((item) => item.kind === kind);
    const attempted = catalogue.flatMap((entry) => latest.has(entry.id) ? [latest.get(entry.id)!] : []);
    return { total: catalogue.length, attempted: attempted.length, independent: attempted.filter((r) => isCorrect(r) && !r.hinted).length };
  };
  const pastWeek = state.results.filter(({ at }) => now - at >= 0 && now - at < 7 * DAY);
  return {
    goal, goalLessons, weakLessons, missed, tagged, recommendation, review,
    practical: caseMetrics('practical'),
    knowledge: caseMetrics('knowledge'),
    recentAttempts: pastWeek.length,
    recentIndependent: pastWeek.filter((r) => isCorrect(r) && !r.hinted).length,
  };
}
