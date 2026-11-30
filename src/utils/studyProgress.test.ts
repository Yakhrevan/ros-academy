import { describe, expect, it } from 'vitest';
import { lessons } from '../data/curriculum';
import { changeNote, normalizeStudyState, studyRecord, studySummary, toggleBookmark, toggleCheckpoint } from './studyProgress';

describe('browser-local study journal', () => {
  it('validates stored notes, bookmark flags and checkpoint identifiers', () => {
    const raw = {
      'ros-nodes': { note: 'a'.repeat(3100), bookmarked: true, checkpoints: ['practice', 'practice', 'fake', 'reflect', 2] },
      'linux-files': { note: 17, bookmarked: 'true', checkpoints: 'understand' },
      deleted: { note: 'unknown', bookmarked: true, checkpoints: ['understand'] },
    };
    const safe = normalizeStudyState(raw, lessons);
    expect(Object.keys(safe)).toEqual(['ros-nodes']);
    expect(studyRecord(safe, 'ros-nodes')).toEqual({ note: 'a'.repeat(3000), bookmarked: true, checkpoints: ['practice', 'reflect'] });
    expect(studyRecord(safe, 'deleted').note).toBe('');
    expect(normalizeStudyState([], lessons)).toEqual({});
    expect(normalizeStudyState(null, lessons)).toEqual({});
  });

  it('edits notes and toggles bookmarks/self-checks without altering completed lessons', () => {
    const savedNote = changeNote({}, 'ros-nodes', 'Remember: QoS matters');
    const savedBookmark = toggleBookmark(savedNote, 'ros-nodes');
    const checked = toggleCheckpoint(savedBookmark, 'ros-nodes', 'understand');
    expect(studyRecord(checked, 'ros-nodes').note).toBe('Remember: QoS matters');
    expect(studyRecord(checked, 'ros-nodes').bookmarked).toBe(true);
    expect(studyRecord(checked, 'ros-nodes').checkpoints).toEqual(['understand']);
    expect(studyRecord(toggleCheckpoint(checked, 'ros-nodes', 'understand'), 'ros-nodes').checkpoints).toEqual([]);
    expect(studyRecord(toggleBookmark(checked, 'ros-nodes'), 'ros-nodes').bookmarked).toBe(false);
    expect(studySummary(lessons, [], checked).completed).toBe(0);
  });

  it('counts only real published lessons and separates completion from self-checks', () => {
    const state = normalizeStudyState({
      'linux-files': { note: 'My note', bookmarked: true, checkpoints: ['understand', 'reflect'] },
      'services': { note: '', bookmarked: true, checkpoints: ['practice'] },
    }, lessons);
    expect(studySummary(lessons, ['linux-files', 'linux-files', 'unknown'], state)).toEqual({
      lessons: lessons.length, completed: 1, bookmarks: 2, notes: 1, checkpoints: 3, totalCheckpoints: lessons.length * 3,
    });
  });
});
