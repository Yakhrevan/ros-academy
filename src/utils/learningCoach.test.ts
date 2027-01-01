import { describe, expect, it } from 'vitest';
import { coachCases, localTutor, skills } from '../data/learningCoach';
import { lessons } from '../data/curriculum';
import { labs } from '../simulators/practicalLabs';
import { projects } from '../data/projects';
import type { AssessmentAttempt } from './assessment';
import { appendCoach, coachOverview, COACH_LIMIT, emptyCoach, normalizeCoach } from './learningCoach';
import type { CoachState } from './learningCoach';

const day = 86400000;
const now = Date.UTC(2026, 11, 6, 9, 20);
const comms: CoachState = { ...emptyCoach(), goal: 'comms' };

describe('learning coach evidence', () => {
  it('maps two complementary cases, an existing project and published prerequisites per pathway', () => {
    expect(new Set(coachCases.map((item) => item.id)).size).toBe(10);
    for (const skill of skills) {
      expect(labs.some(({ id }) => id === skill.labId)).toBe(true);
      expect(projects.some(({ id }) => id === skill.projectId)).toBe(true);
      expect(skill.lessons.filter((id) => lessons.some((lesson) => lesson.id === id)).length).toBeGreaterThanOrEqual(2);
      expect(coachCases.filter((item) => item.skill === skill.id).map(({ kind }) => kind)).toEqual(['knowledge', 'practical']);
    }
    for (const item of coachCases) {
      expect(item.options[item.answer]).toBeTruthy();
      expect(localTutor.hintFor({ caseId: item.id })).toBe(item.hint);
    }
    expect(localTutor.hintFor({ caseId: '__proto__' })).toBeNull();
  });

  it('does not treat a new learner as weak or passed', () => {
    const view = coachOverview(comms, [], [], now);
    expect(view.missed).toEqual([]);
    expect(view.weakLessons).toEqual([]);
    expect(view.review).toEqual([]);
    expect(view.recommendation).toMatchObject({ kind: 'case', item: { id: 'service-or-action' } });
    expect(view.practical).toEqual({ total: 5, attempted: 0, independent: 0 });
  });

  it('recommends a prerequisite for weak evidence in the selected pathway only', () => {
    const miss: AssessmentAttempt = { id: 'q1', kind: 'lesson', targetId: 'qos', checkId: 'quiz', choice: 1, correct: false, at: now };
    expect(coachOverview(comms, [miss], [], now).recommendation).toMatchObject({ kind: 'lesson', lesson: { id: 'ros-nodes' } });
    expect(coachOverview(comms, [miss], ['ros-nodes'], now).recommendation).toMatchObject({ kind: 'lesson', lesson: { id: 'qos' } });
    expect(coachOverview(emptyCoach(), [miss], [], now).weakLessons).toEqual([]);
  });

  it('prioritizes a missed trace and does not award an assisted answer as independent', () => {
    let state = appendCoach(comms, { caseId: 'endpoint-trace', choice: 0, hinted: false, at: now - 2 }, now);
    expect(coachOverview(state, [], [], now).recommendation).toMatchObject({ kind: 'case', item: { id: 'endpoint-trace' } });
    state = appendCoach(state, { caseId: 'endpoint-trace', choice: 1, hinted: true, at: now - 1 }, now);
    let view = coachOverview(state, [], [], now);
    expect(view.missed).toHaveLength(0);
    expect(view.review.map(({ item }) => item.id)).toEqual(['endpoint-trace']);
    expect(view.practical).toEqual({ total: 5, attempted: 1, independent: 0 });
    state = appendCoach(state, { caseId: 'endpoint-trace', choice: 1, hinted: false, at: now }, now);
    view = coachOverview(state, [], [], now);
    expect(view.review).toEqual([]);
    expect(view.practical.independent).toBe(1);
    expect(view.recentAttempts).toBe(3);
    expect(view.recentIndependent).toBe(1);
  });

  it('makes a three-day refresh due and excludes results outside the seven-day metrics', () => {
    const state = appendCoach(comms, { caseId: 'endpoint-trace', choice: 1, hinted: false, at: now }, now);
    expect(coachOverview(state, [], [], now + 3 * day - 1).review).toHaveLength(0);
    expect(coachOverview(state, [], [], now + 3 * day).review).toHaveLength(1);
    const view = coachOverview(state, [], [], now + 7 * day);
    expect(view.recentAttempts).toBe(0);
    expect(view.practical.independent).toBe(1);
  });

  it('sanitizes invalid fields and bounds history without persisting score claims or text', () => {
    const valid = { caseId: 'endpoint-trace', choice: 0, hinted: false, at: now };
    const normalized = normalizeCoach({ version: 1, goal: 'unknown', results: [
      null, { ...valid, caseId: 'unknown' }, { ...valid, choice: 5 }, { ...valid, hinted: 'false' },
      { ...valid, at: now + 300001 }, { ...valid, correct: true, answerText: 'must be discarded' },
    ] }, now);
    expect(normalized).toEqual({ ...emptyCoach(), results: [valid] });
    expect(normalizeCoach({ ...comms, results: Array(COACH_LIMIT + 8).fill(valid) }, now).results).toHaveLength(COACH_LIMIT);
    expect(normalizeCoach({ version: 2 }, now)).toEqual(emptyCoach());
  });
});
