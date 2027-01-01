// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProjectsPage from './ProjectsPage';

beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

describe('project workshop', () => {
  it('opens a real roadmap with instructions and preserved project steps', async () => {
    render(<ProjectsPage onOpenLesson={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: /view project roadmap/i })).toHaveLength(11);
    await userEvent.click(screen.getAllByRole('button', { name: /view project roadmap/i })[0]);
    expect(screen.getByText('Model base and wheels')).toBeTruthy();
    expect(screen.getByText('Simulate encoders and odometry')).toBeTruthy();
    expect(screen.getByText('Test velocity commands')).toBeTruthy();
    expect(screen.getByText(/check_urdf robot.urdf/)).toBeTruthy();
    expect(screen.getByText(/Manual checklist — not a live execution result/)).toBeTruthy();
  });

  it('persists manual step checks and links to existing prerequisite lessons', async () => {
    const openLesson = vi.fn();
    const view = render(<ProjectsPage onOpenLesson={openLesson} />);
    await userEvent.click(screen.getAllByRole('button', { name: /view project roadmap/i })[0]);
    await userEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(screen.getByText('1 of 3 steps self-checked')).toBeTruthy();
    const saved = JSON.parse(window.localStorage.getItem('ros-academy:project-step-checks')!);
    expect(saved['diff-drive']).toEqual(['model']);
    await userEvent.click(screen.getByRole('button', { name: /ros nodes/i }));
    expect(openLesson).toHaveBeenCalledWith('ros-nodes');
    view.unmount();
    render(<ProjectsPage onOpenLesson={vi.fn()} />);
    await userEvent.click(screen.getAllByRole('button', { name: /view project roadmap/i })[0]);
    expect(screen.getAllByRole('checkbox')[0].hasAttribute('checked') || (screen.getAllByRole('checkbox')[0] as HTMLInputElement).checked).toBe(true);
  });
});
