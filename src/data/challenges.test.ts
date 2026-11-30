import { describe, expect, it } from 'vitest';
import { lessons } from './curriculum';
import { challenges, gradeChallenge } from './challenges';

describe('independent practice challenges', () => {
  it('provides six distinct, valid challenges connected to actual lessons', () => {
    expect(challenges).toHaveLength(6);
    expect(new Set(challenges.map((challenge) => challenge.id)).size).toBe(6);
    for (const challenge of challenges) {
      expect(lessons.some((lesson) => lesson.id === challenge.relatedLessonId)).toBe(true);
      if (challenge.kind === 'choice') {
        expect(challenge.options?.length).toBeGreaterThanOrEqual(3);
        expect(challenge.correctIndex).toBeGreaterThanOrEqual(0);
        expect(challenge.correctIndex).toBeLessThan(challenge.options!.length);
      } else {
        expect(challenge.acceptedAnswers?.length).toBeGreaterThan(0);
      }
    }
  });

  it('grades multiple-choice answers with no false positives', () => {
    const challenge = challenges[0];
    expect(gradeChallenge(challenge, challenge.correctIndex!)).toBe(true);
    expect(gradeChallenge(challenge, 0)).toBe(false);
    expect(gradeChallenge(challenge, '1')).toBe(false);
  });

  it('grades typed commands with whitespace normalization but no unsafe execution', () => {
    const challenge = challenges.find((item) => item.kind === 'command')!;
    expect(gradeChallenge(challenge, '  ros2   topic   echo  /scan  ')).toBe(true);
    expect(gradeChallenge(challenge, 'ros2 topic echo /cmd_vel')).toBe(false);
    expect(gradeChallenge(challenge, 'ros2 topic echo /scan; sudo rm -rf /')).toBe(false);
  });
});
