// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChallengesPage from './ChallengesPage';

beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

describe('games and practice flow', () => {
  it('opens a genuine challenge instead of redirecting into a lesson', async () => {
    const openLesson = vi.fn();
    render(<ChallengesPage onCorrect={vi.fn()} onOpenLesson={openLesson} />);
    expect(screen.getAllByRole('button', { name: /start challenge/i })).toHaveLength(6);
    await userEvent.click(screen.getAllByRole('button', { name: /start challenge/i })[0]);
    expect(screen.getByRole('heading', { name: 'Engineering scenario' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Answer options' })).toBeTruthy();
    expect(openLesson).not.toHaveBeenCalled();
  });

  it('does not award XP for a wrong answer, and only once for a correct answer', async () => {
    const onCorrect = vi.fn();
    render(<ChallengesPage onCorrect={onCorrect} onOpenLesson={vi.fn()} />);
    await userEvent.click(screen.getAllByRole('button', { name: /start challenge/i })[0]);
    await userEvent.click(screen.getByRole('button', { name: /The topic name/i }));
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(screen.getByRole('status').textContent).toContain('Not yet');
    expect(onCorrect).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: /subscription callback/i }));
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(onCorrect).toHaveBeenCalledTimes(1);
    expect(onCorrect).toHaveBeenCalledWith('match-concept');
    await userEvent.click(screen.getByRole('button', { name: /choose another challenge/i }));
    const card = screen.getByRole('heading', { name: 'Match the concept' }).closest('article')!;
    expect(within(card).getByText('Passed')).toBeTruthy();
    await userEvent.click(within(card).getByRole('button', { name: /practice again/i }));
    await userEvent.click(screen.getByRole('button', { name: /subscription callback/i }));
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(onCorrect).toHaveBeenCalledTimes(1);
  });

  it('checks commands as text and does not execute them', async () => {
    const onCorrect = vi.fn();
    render(<ChallengesPage onCorrect={onCorrect} onOpenLesson={vi.fn()} />);
    await userEvent.click(screen.getAllByRole('button', { name: /start challenge/i })[1]);
    const input = screen.getByRole('textbox', { name: /ROS 2 terminal command/i });
    await userEvent.type(input, 'ros2 topic echo /scan');
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(screen.getByRole('status').textContent).toContain('Correct');
    expect(onCorrect).toHaveBeenCalledWith('fill-command');
  });

  it('records only explicit graded submissions, including retries, with no command text', async () => {
    const onAttempt = vi.fn();
    render(<ChallengesPage onCorrect={vi.fn()} onOpenLesson={vi.fn()} onAttempt={onAttempt}/>);
    await userEvent.click(screen.getAllByRole('button', { name: /start challenge/i })[0]);
    await userEvent.click(screen.getByRole('button', { name: /topic name/i }));
    expect(onAttempt).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(onAttempt).toHaveBeenCalledWith('match-concept', 0, false);
    await userEvent.click(screen.getByRole('button', { name: /subscription callback/i }));
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(onAttempt).toHaveBeenCalledWith('match-concept', 1, true);
    expect(onAttempt).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('button', { name: /choose another challenge/i }));
    const commandCard = screen.getByRole('heading', { name: 'Fill in the command' }).closest('article')!;
    await userEvent.click(within(commandCard).getByRole('button', { name: /start challenge/i }));
    await userEvent.type(screen.getByRole('textbox', { name: /ROS 2 terminal command/i }), 'ros2 topic echo /scan');
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }));
    expect(onAttempt).toHaveBeenCalledWith('fill-command', null, true);
  });

  it('accepts a deep-linked challenge and resets pending answers after history navigation', async () => {
    const onSelectChallenge = vi.fn();
    const props = { onCorrect: vi.fn(), onOpenLesson: vi.fn(), onSelectChallenge };
    const view = render(<ChallengesPage {...props} selectedId="match-concept" />);
    await userEvent.click(screen.getByRole('button', { name: /topic name/i }));
    expect(screen.getByRole('button', { name: /topic name/i }).getAttribute('aria-pressed')).toBe('true');
    view.rerender(<ChallengesPage {...props} selectedId="qos-compatibility" />);
    expect(screen.getByRole('heading', { name: 'Engineering scenario' })).toBeTruthy();
    view.rerender(<ChallengesPage {...props} selectedId="match-concept" />);
    expect(screen.getByRole('button', { name: /topic name/i }).getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(screen.getByRole('button', { name: /All challenges/i }));
    expect(onSelectChallenge).toHaveBeenCalledWith(null);
  });
});
