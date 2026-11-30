import type { Lesson } from '../types/lesson';

export const pathPhases: Record<string, string> = {
  'Programming for Robotics': 'Programming',
  'Industrial Engineering': 'Industrial Robotics',
};

export function lessonsForPath(pathName: string, lessons: readonly Lesson[]): Lesson[] {
  const phase = pathPhases[pathName] ?? pathName;
  return lessons.filter((lesson) => lesson.phase === phase);
}

export function normalizeCompletedLessons(value: unknown, lessons: readonly Lesson[]): string[] {
  if (!Array.isArray(value)) return [];
  const knownIds = new Set(lessons.map((lesson) => lesson.id));
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && knownIds.has(id)))];
}

export function progressForPath(pathName: string, lessons: readonly Lesson[], completed: readonly string[]) {
  const pathLessons = lessonsForPath(pathName, lessons);
  const completedIds = new Set(completed);
  const done = pathLessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const total = pathLessons.length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    next: pathLessons.find((lesson) => !completedIds.has(lesson.id)) ?? null,
  };
}
