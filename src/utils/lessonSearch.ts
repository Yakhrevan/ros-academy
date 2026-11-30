import type { Lesson } from '../types/lesson';
import { pathPhases } from './progress';

export type LessonFilters = {
  query: string;
  pathName?: string;
  level?: string;
  incompleteOnly?: boolean;
};

export function searchLessons(lessons: readonly Lesson[], completed: readonly string[], filters: LessonFilters): Lesson[] {
  const words = filters.query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const completedIds = new Set(completed);
  const selectedPhase = filters.pathName ? pathPhases[filters.pathName] ?? filters.pathName : '';

  return lessons.filter((lesson) => {
    if (selectedPhase && lesson.phase !== selectedPhase) return false;
    if (filters.level && lesson.level !== filters.level) return false;
    if (filters.incompleteOnly && completedIds.has(lesson.id)) return false;
    const text = [lesson.title, lesson.description, lesson.phase, lesson.level,
      ...lesson.objectives, lesson.explanation, lesson.industrial].join(' ').toLocaleLowerCase();
    return words.every((word) => text.includes(word));
  });
}
