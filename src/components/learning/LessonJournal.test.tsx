// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { lessons } from '../../data/curriculum';
import LessonJournal from './LessonJournal';

afterEach(cleanup);

describe('lesson journal', () => {
  it('shows advisory prerequisites, editable notes and separate self-checks', async () => {
    const lesson = lessons.find((item) => item.id === 'services')!;
    const onNoteChange = vi.fn();
    const onToggleBookmark = vi.fn();
    const onToggleCheckpoint = vi.fn();
    const onOpenLesson = vi.fn();
    render(<LessonJournal lesson={lesson} completed={[]} study={{}} storageError={false}
      onNoteChange={onNoteChange} onToggleBookmark={onToggleBookmark} onToggleCheckpoint={onToggleCheckpoint} onOpenLesson={onOpenLesson}/>);
    expect(screen.getByText(/not locked requirements/i)).toBeTruthy();
    expect(screen.getByText(/suggested topic first/i)).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Nodes, topics & message flow' }));
    expect(onOpenLesson).toHaveBeenCalledWith(expect.objectContaining({ id: 'ros-nodes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Bookmark lesson' }));
    expect(onToggleBookmark).toHaveBeenCalledWith('services');
    await userEvent.click(screen.getByRole('checkbox', { name: /I can explain the main concept/i }));
    expect(onToggleCheckpoint).toHaveBeenCalledWith('services', 'understand');
    fireEvent.change(screen.getByRole('textbox', { name: 'Notes for Services & actions' }), { target: { value: 'Request and response' } });
    expect(onNoteChange).toHaveBeenCalledWith('services', 'Request and response');
    expect(screen.getByText(/not graded assessments/i)).toBeTruthy();
  });

  it('discloses when persistence is unavailable without fabricating a save', () => {
    const lesson = lessons[0];
    render(<LessonJournal lesson={lesson} completed={[]} study={{}} storageError={true}
      onNoteChange={vi.fn()} onToggleBookmark={vi.fn()} onToggleCheckpoint={vi.fn()} onOpenLesson={vi.fn()}/>);
    expect(screen.getByText(/Storage unavailable — changes only in this session/)).toBeTruthy();
    expect(screen.getByText(/No recommended prerequisites/i)).toBeTruthy();
  });
});
