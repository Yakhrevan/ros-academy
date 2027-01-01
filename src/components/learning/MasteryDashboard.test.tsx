// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MasteryDashboard from './MasteryDashboard';
import { lessons } from '../../data/curriculum';
import { lessonsForPath } from '../../utils/progress';
import type { AssessmentAttempt } from '../../utils/assessment';

afterEach(() => cleanup());
const at = Date.now();
const attempts: AssessmentAttempt[] = [
  { id: 'miss', kind: 'lesson', targetId: 'ros-nodes', checkId: 'quiz', choice: 0, correct: false, at },
  { id: 'pass', kind: 'challenge', targetId: 'match-concept', checkId: 'challenge', choice: 1, correct: true, at: at + 1 },
];

function setup(items = attempts) {
  const onOpenLesson = vi.fn();
  const onOpenChallenge = vi.fn();
  render(<MasteryDashboard attempts={items} completed={[]} storageError={false} onOpenLesson={onOpenLesson} onOpenChallenge={onOpenChallenge}/>);
  return { onOpenLesson, onOpenChallenge };
}

describe('M3 mastery dashboard', () => {
  it('shows revision suggestions from wrong checks and accurate separate analytics', async () => {
    const { onOpenLesson, onOpenChallenge } = setup();
    expect(screen.getByRole('heading', { name: 'Mastery & assessment' })).toBeTruthy();
    expect(screen.getByText(`1 / ${lessons.length}`)).toBeTruthy();
    expect(screen.getByText('1 / 42')).toBeTruthy();
    expect(screen.getByText('1 lesson checks · 1 challenge submissions · 100% challenge accuracy')).toBeTruthy();
    const revision = screen.getByRole('heading', { name: 'What to practise next' }).closest('article')!;
    expect(within(revision).getAllByText('Nodes, topics & message flow')).toHaveLength(1);
    await userEvent.click(within(revision).getAllByRole('button', { name: /Practise/i })[0]);
    expect(onOpenLesson).toHaveBeenCalledWith(expect.objectContaining({ id: 'ros-nodes' }));
    const history = screen.getByRole('heading', { name: 'Recent submitted attempts' }).closest('article')!;
    await userEvent.click(within(history).getAllByRole('button', { name: /Revisit/i })[0]);
    expect(onOpenChallenge).toHaveBeenCalledWith('match-concept');
  });

  it('filters by phase and evidence status with an informative empty state', async () => {
    setup();
    const rosCoreCount = lessonsForPath('ROS 2 Core', lessons).length;
    await userEvent.selectOptions(screen.getByLabelText('Learning path'), 'ROS 2 Core');
    expect(screen.getByRole('status').textContent).toContain(`Showing ${rosCoreCount} of ${lessons.length} published topics`);
    await userEvent.selectOptions(screen.getByLabelText('Evidence'), 'needs-review');
    expect(screen.getByRole('status').textContent).toContain(`Showing 1 of ${lessons.length} published topics`);
    await userEvent.selectOptions(screen.getByLabelText('Learning path'), 'Linux Fundamentals');
    expect(screen.getByRole('status').textContent).toContain(`Showing 0 of ${lessons.length} published topics`);
    expect(screen.getByRole('status').textContent).toContain('Showing 3 of 42 published topics');
    await userEvent.selectOptions(screen.getByLabelText('Evidence'), 'needs-review');
    expect(screen.getByRole('status').textContent).toContain('Showing 1 of 42 published topics');
    await userEvent.selectOptions(screen.getByLabelText('Learning path'), 'Linux Fundamentals');
    expect(screen.getByRole('status').textContent).toContain('Showing 0 of 42 published topics');
    expect(screen.getByText('No topics match those filters.')).toBeTruthy();
  });

  it('explains no attempts and local storage failure honestly', () => {
    render(<MasteryDashboard attempts={[]} completed={[]} storageError={true} onOpenLesson={vi.fn()} onOpenChallenge={vi.fn()}/>);
    expect(screen.getByText(/No submitted attempts yet/)).toBeTruthy();
    expect(screen.getByText(/Browser storage is unavailable/)).toBeTruthy();
    expect(screen.getByText(/These reflect repeated practice/)).toBeTruthy();
  });
});
