// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StudyDashboard from './StudyDashboard';
import { lessons } from '../../data/curriculum';

afterEach(cleanup);

describe('study dashboard', () => {
  it('distinguishes completed lessons from personal checkpoints and opens saved work', async () => {
    const onOpenLesson = vi.fn();
    const onOpenPath = vi.fn();
    render(<StudyDashboard completed={['linux-files']} study={{
      'ros-nodes': { note: 'Investigate discovery timing', bookmarked: true, checkpoints: ['understand', 'reflect'] },
    }} onOpenLesson={onOpenLesson} onOpenPath={onOpenPath}/>);
    expect(screen.getByText(`1 / ${lessons.length}`)).toBeTruthy();
    expect(screen.getByText(`2 / ${lessons.length * 3}`)).toBeTruthy();
    expect(screen.getByText('1 / 42')).toBeTruthy();
    expect(screen.getByText('2 / 126')).toBeTruthy();
    expect(screen.getByText('Investigate discovery timing')).toBeTruthy();
    const buttons = screen.getAllByRole('button', { name: /Nodes, topics & message flow/i });
    await userEvent.click(buttons[0]);
    expect(onOpenLesson).toHaveBeenCalledWith(expect.objectContaining({ id: 'ros-nodes' }));
    await userEvent.click(screen.getByRole('button', { name: /ROS 2 Core/i }));
    expect(onOpenPath).toHaveBeenCalledWith('ROS 2 Core');
  });

  it('keeps a compact overview on the original dashboard', async () => {
    const onOpenDashboard = vi.fn();
    render(<StudyDashboard compact completed={[]} study={{}} onOpenLesson={vi.fn()} onOpenPath={vi.fn()} onOpenDashboard={onOpenDashboard}/>);
    expect(screen.getByRole('heading', { name: 'Your learning toolkit' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Bookmarked lessons' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Open study dashboard/i }));
    expect(onOpenDashboard).toHaveBeenCalledOnce();
  });
});
