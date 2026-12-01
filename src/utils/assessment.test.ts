import { describe, expect, it } from 'vitest';
import { challenges } from '../data/challenges';
import { commandLessons } from '../data/commandLessons';
import { linuxCheckFor } from '../data/linuxChecks';
import { lessons } from '../data/curriculum';
import { appendAssessment, ASSESSMENT_HISTORY_LIMIT, assessmentOverview, emptyAssessment, lessonEvidence, normalizeAssessment, revisionCandidates, validAttempt } from './assessment';
import type { AssessmentAttempt } from './assessment';

const date = 1796000000000;
function attempt(id: string, props: Partial<AssessmentAttempt> = {}): AssessmentAttempt {
  return { id, kind: 'lesson', targetId: 'ros-nodes', checkId: 'quiz', choice: 1, correct: true, at: date, ...props };
}

describe('M3 assessment storage contract', () => {
  it('rejects unknown versions, invalid shapes, fake target IDs and impossible timestamps', () => {
    expect(normalizeAssessment({ version: 9, attempts: [attempt('a')] }, date).attempts).toEqual([]);
    expect(normalizeAssessment({ version: 1, attempts: 'not-array' }, date).attempts).toEqual([]);
    expect(normalizeAssessment(null, date).attempts).toEqual([]);
    expect(validAttempt(attempt('a', { targetId: '__fake__' }), date)).toBe(false);
    expect(validAttempt(attempt('a', { at: date + 300001 }), date)).toBe(false);
    expect(validAttempt(attempt('a', { at: NaN }), date)).toBe(false);
    expect(validAttempt(attempt('a', { choice: -1 }), date)).toBe(false);
    expect(validAttempt(attempt('a', { choice: 99 }), date)).toBe(false);
    expect(validAttempt(attempt('a', { correct: false }), date)).toBe(false);
    expect(validAttempt(attempt('bad id'), date)).toBe(false);
  });

  it('accepts actual Linux step checks and rejects non-rendered steps and wrong answers', () => {
    expect(validAttempt(attempt('linux-ok', { targetId: 'linux-files', checkId: 'pwd', choice: 0 }), date)).toBe(true);
    expect(validAttempt(attempt('linux-bad', { targetId: 'linux-files', checkId: 'pwd', choice: 1, correct: false }), date)).toBe(true);
    expect(validAttempt(attempt('linux-forged', { targetId: 'linux-files', checkId: 'pwd', choice: 2, correct: true }), date)).toBe(false);
    expect(validAttempt(attempt('linux-hidden', { targetId: 'linux-files', checkId: 'cd-parent', choice: 1 }), date)).toBe(false);
  });

  it('recognizes choice and command challenges without persisting arbitrary typed text', () => {
    expect(validAttempt(attempt('game-a', { kind: 'challenge', targetId: 'match-concept', checkId: 'challenge', choice: 1 }), date)).toBe(true);
    expect(validAttempt(attempt('game-b', { kind: 'challenge', targetId: 'match-concept', checkId: 'challenge', choice: 0, correct: false }), date)).toBe(true);
    expect(validAttempt(attempt('game-c', { kind: 'challenge', targetId: 'fill-command', checkId: 'challenge', choice: null }), date)).toBe(true);
    expect(validAttempt(attempt('game-d', { kind: 'challenge', targetId: 'fill-command', checkId: 'challenge', choice: 0 }), date)).toBe(false);
    expect(challenges).toHaveLength(6);
  });

  it('discards duplicates, unknown records, unexpected fields and bounds history', () => {
    const oversized = Array.from({ length: ASSESSMENT_HISTORY_LIMIT + 50 }, (_, index) => attempt(`attempt-${index}`));
    const normalized = normalizeAssessment({ version: 1, attempts: [attempt('duplicate'), attempt('duplicate'), attempt('nope', { targetId: 'missing' }), ...oversized, { ...attempt('stripped'), secret: 'do not persist' }] }, date);
    expect(normalized.attempts).toHaveLength(ASSESSMENT_HISTORY_LIMIT);
    expect(normalized.attempts[0].id).toBe('attempt-51');
    expect(normalized.attempts[normalized.attempts.length - 1]).toEqual(attempt('stripped'));
    expect(normalized.attempts[normalized.attempts.length - 1]).not.toHaveProperty('secret');
    const initial = emptyAssessment();
    expect(appendAssessment(initial, attempt('unique', { at: Date.now() })).attempts).toHaveLength(1);
    expect(appendAssessment(initial, attempt('invalid', { targetId: 'absent', at: Date.now() }))).toBe(initial);
  });

  it('does not conflate XP, completion, manual checkpoints or games with lesson evidence', () => {
    const none = assessmentOverview([]);
    expect(none.assessed).toBe(0);
    expect(none.lessonAccuracy).toBeNull();
    expect(none.evidence).toHaveLength(lessons.length);
    const withGame = assessmentOverview([attempt('challenge', { kind: 'challenge', targetId: 'match-concept', checkId: 'challenge' })]);
    expect(withGame.assessed).toBe(0);
    expect(withGame.challengeAttempts).toBe(1);
    expect(withGame.lessonAttempts).toBe(0);
  });
});

describe('M3 evidence and revision recommendations', () => {
  it('uses latest graded attempt and requires repeat practice for on-track standard quizzes', () => {
    const correct = attempt('one');
    expect(lessonEvidence([correct], 'ros-nodes').status).toBe('building');
    expect(lessonEvidence([correct, attempt('two')], 'ros-nodes').status).toBe('on-track');
    const wrong = attempt('three', { choice: 0, correct: false });
    expect(lessonEvidence([correct, attempt('two'), wrong], 'ros-nodes').status).toBe('needs-review');
    expect(lessonEvidence([correct, wrong, attempt('four')], 'ros-nodes').status).toBe('building');
    expect(lessonEvidence([correct, wrong, attempt('four'), attempt('five')], 'ros-nodes').status).toBe('on-track');
  });

  it('requires all Linux checks to be correct and revisits the specific missed step', () => {
    const good = attempt('good', { targetId: 'linux-files', checkId: 'pwd', choice: 0 });
    const bad = attempt('bad', { targetId: 'linux-files', checkId: 'ls', choice: 0, correct: false });
    expect(lessonEvidence([good], 'linux-files').status).toBe('building');
    expect(lessonEvidence([good, bad], 'linux-files').status).toBe('needs-review');
    const repaired = attempt('repaired', { targetId: 'linux-files', checkId: 'ls', choice: 1 });
    expect(lessonEvidence([good, bad, repaired], 'linux-files').status).toBe('building');
    expect(lessonEvidence([good, bad, repaired], 'linux-files').checksPassed).toBe(2);
    const allSteps = commandLessons['linux-files'].steps.filter((step) => !['cd-ros2-ws', 'pwd-verify', 'cd-parent'].includes(step.id));
    const complete = allSteps.map((step, index) => attempt(`check-${index}`, {
      targetId: 'linux-files', checkId: step.id, choice: linuxCheckFor(step.id).correct, correct: true,
    }));
    expect(lessonEvidence(complete, 'linux-files').checksTotal).toBe(allSteps.length);
    expect(lessonEvidence(complete, 'linux-files').status).toBe('on-track');
  });

  it('orders missed topics before partial evidence and incomplete unassessed lessons', () => {
    const needsReview = attempt('wrong', { targetId: 'services', choice: 0, correct: false, at: date + 2 });
    const partial = attempt('partial', { targetId: 'ros-nodes', at: date + 1 });
    const proposed = revisionCandidates([partial, needsReview], ['linux-files']);
    expect(proposed[0].lessonId).toBe('services');
    expect(proposed[1].lessonId).toBe('ros-nodes');
    expect(proposed).toHaveLength(5);
    expect(proposed.find((entry) => entry.lessonId === 'linux-files')).toBeUndefined();
    expect(revisionCandidates([], [], 0)).toEqual([]);
    expect(revisionCandidates([], lessons.map((lesson) => lesson.id), 1)).toHaveLength(1);
  });
});
