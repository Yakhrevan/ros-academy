// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CoursePathDetail from './CoursePathDetail';

afterEach(() => cleanup());

describe('course path detail', () => {
  it('continues with the first unfinished lesson and displays actual counts', async () => {
    const openLesson = vi.fn();
    render(<CoursePathDetail pathName="ROS 2 Core" completed={['ros-nodes']} onBack={vi.fn()} onSelectPath={vi.fn()} onOpenLesson={openLesson} />);
    expect(screen.getByText(/1 of 3 available lessons completed/)).toBeTruthy();
    expect(screen.getAllByText('Services & actions')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Published lesson sequence' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /start lesson/i }));
    expect(openLesson).toHaveBeenCalledWith(expect.objectContaining({ id: 'services' }));
  });

  it('does not claim a next lesson when all available lessons are done', () => {
    render(<CoursePathDetail pathName="ROS 2 Core" completed={['ros-nodes', 'services', 'ros-package-launch']} onBack={vi.fn()} onSelectPath={vi.fn()} onOpenLesson={vi.fn()} />);
    expect(screen.getByText('All available lessons completed')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /start lesson/i })).toBeNull();
  });
});
