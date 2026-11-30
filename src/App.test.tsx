// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => { window.localStorage.clear(); window.location.hash = ''; });
afterEach(() => { cleanup(); window.location.hash = ''; });

describe('learning UX integration', () => {
  it('opens a bookmarked lesson and resolves curriculum sidebar aliases', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/lesson/ros-nodes';
    render(<App />);
    expect(screen.getByRole('heading', { name: /Nodes, topics & message flow/ })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^Programming$/ }));
    expect(window.location.hash).toBe('#/paths/programming-for-robotics');
    expect(screen.getByRole('heading', { name: 'Programming for Robotics' })).toBeTruthy();
  });

  it('keeps keyboard focus on the global search while navigating to results', async () => {
    const user = userEvent.setup();
    render(<App />);
    const search = screen.getByRole('searchbox', { name: 'Search lessons and concepts' });
    await user.click(search);
    await user.type(search, 'qos');
    expect(window.location.hash).toBe('#/paths');
    expect(document.activeElement).toBe(search);
    expect(screen.getByRole('heading', { name: 'DDS discovery & QoS' })).toBeTruthy();
  });

  it('resumes the next unfinished lesson when the recent lesson is complete', async () => {
    window.localStorage.setItem('ros-academy:dashboard-progress', JSON.stringify({ completed: ['linux-files'], lastLessonId: 'linux-files', xp: 20 }));
    const { container } = render(<App />);
    const resume = container.querySelector('.dashboard-resume-row')!;
    expect(resume.textContent).toContain('Processes, signals & environment');
    expect(resume.querySelector('button')?.textContent).toContain('Start next lesson');
  });

  it('connects lesson notes and bookmarks to the study dashboard without granting XP', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/lesson/services';
    render(<App />);
    const notes = screen.getByRole('textbox', { name: 'Notes for Services & actions' });
    fireEvent.change(notes, { target: { value: 'Need to compare actions and services' } });
    await user.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
    await user.click(screen.getByRole('checkbox', { name: /I know where this applies/i }));
    await user.click(screen.getByRole('button', { name: 'My study dashboard' }));
    expect(window.location.hash).toBe('#/study');
    expect(screen.getByRole('heading', { name: 'My learning dashboard' })).toBeTruthy();
    expect(screen.getByText('Need to compare actions and services')).toBeTruthy();
    expect(screen.getByText('1 / 66')).toBeTruthy();
    expect(screen.getByText('0 / 22')).toBeTruthy();
    expect(screen.getByText('0 XP')).toBeTruthy();
  });
});
