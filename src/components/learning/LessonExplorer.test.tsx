// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LessonExplorer from './LessonExplorer';
import { lessons } from '../../data/curriculum';
import { lessonsForPath } from '../../utils/progress';

afterEach(cleanup);

describe('lesson explorer', () => {
  it('filters by path and incomplete status, and clears filters', async () => {
    const user = userEvent.setup();
    const open = vi.fn();
    render(<LessonExplorer query="" onQueryChange={vi.fn()} completed={['ros-nodes']} onOpenLesson={open} />);
    const rosCoreCount = lessonsForPath('ROS 2 Core', lessons).length;
    expect(screen.getByRole('status').textContent).toContain(`${lessons.length} available lessons`);
    await user.selectOptions(screen.getByLabelText('Learning path'), 'ROS 2 Core');
    expect(screen.getByRole('status').textContent).toContain(`${rosCoreCount} available lessons`);
    await user.click(screen.getByLabelText('Incomplete only'));
    expect(screen.getByRole('status').textContent).toContain(`${rosCoreCount - 1} available lesson`);
    expect(screen.getByText('Services & actions')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect(screen.getByRole('status').textContent).toContain(`${lessons.length} available lessons`);
  });

  it('offers an empty state and recovers to all published lessons', async () => {
    const user = userEvent.setup();
    render(<LessonExplorer query="" onQueryChange={vi.fn()} completed={[]} onOpenLesson={vi.fn()} />);
    await user.selectOptions(screen.getByLabelText('Learning path'), 'Linux Fundamentals');
    await user.selectOptions(screen.getByLabelText('Difficulty'), 'Project');
    expect(screen.getByRole('heading', { name: 'No published lessons in this selection' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Show all lessons/i }));
    expect(screen.getByRole('status').textContent).toContain(`${lessons.length} available lessons`);
    expect(screen.getByRole('status').textContent).toContain('42 available lessons');
    await user.selectOptions(screen.getByLabelText('Learning path'), 'ROS 2 Core');
    expect(screen.getByRole('status').textContent).toContain('3 available lessons');
    await user.click(screen.getByLabelText('Incomplete only'));
    expect(screen.getByRole('status').textContent).toContain('2 available lessons');
    expect(screen.getByText('Services & actions')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect(screen.getByRole('status').textContent).toContain('42 available lessons');
  });

  it('offers an empty state for a filter with no results', async () => {
    const user = userEvent.setup();
    render(<LessonExplorer query="" onQueryChange={vi.fn()} completed={[]} onOpenLesson={vi.fn()} />);
    await user.selectOptions(screen.getByLabelText('Learning path'), 'Industrial Engineering');
    expect(screen.getByRole('status').textContent).toContain('3 available lessons');
    await user.selectOptions(screen.getByLabelText('Difficulty'), 'Beginner');
    expect(screen.getByRole('heading', { name: 'No published lessons in this selection' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Show all lessons/i }));
    expect(screen.getByRole('status').textContent).toContain('42 available lessons');
  });
});
