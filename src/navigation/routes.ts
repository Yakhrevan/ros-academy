import { lessons, paths } from '../data/curriculum';
import { challenges } from '../data/challenges';
import { projects } from '../data/projects';
import { labs } from '../simulators/practicalLabs';
import type { LabId } from '../simulators/practicalLabs';
import { ACADEMY_PILLARS } from '../platform/registry';
import type { PillarId } from '../platform/contracts';

export type AcademyRoute =
  | { page: 'dashboard' | 'paths' | 'study' | 'mastery' | 'labs' | 'workspace' | 'ros' | 'math' | 'games' | 'projects' }
  | { page: 'dashboard' | 'paths' | 'study' | 'mastery' | 'coach' | 'labs' | 'workspace' | 'ros' | 'games' | 'projects' }
  | { page: 'lab'; labId: LabId }
  | { page: 'path'; pathName: string }
  | { page: 'lesson'; lessonId: string }
  | { page: 'challenge'; challengeId: string }
  | { page: 'project'; projectId: string }
  | { page: 'pillar'; pillarId: PillarId }
  | { page: 'release' };

export function pathSlug(name: string): string {
  return name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function canonicalPathName(name: string): string {
  if (name === 'Programming') return 'Programming for Robotics';
  if (name === 'Industrial Robotics') return 'Industrial Engineering';
  return name;
}

export function routeToHash(route: AcademyRoute): string {
  switch (route.page) {
    case 'lab': return `#/labs/${encodeURIComponent(route.labId)}`;
    case 'path': return `#/paths/${pathSlug(canonicalPathName(route.pathName))}`;
    case 'lesson': return `#/lesson/${encodeURIComponent(route.lessonId)}`;
    case 'challenge': return `#/games/${encodeURIComponent(route.challengeId)}`;
    case 'project': return `#/projects/${encodeURIComponent(route.projectId)}`;
    case 'pillar': return `#/pillar/${encodeURIComponent(route.pillarId)}`;
    default: return `#/${route.page}`;
  }
}

export function routeFromHash(hash: string): AcademyRoute {
  const [page, rawId, extra] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'release' && !rawId && !extra) return { page: 'release' };
  if (extra) return { page: 'dashboard' };
  if (!rawId && ['dashboard', 'paths', 'study', 'mastery', 'labs', 'workspace', 'ros', 'math', 'games', 'projects'].includes(page)) {
    return { page: page as 'dashboard' | 'paths' | 'study' | 'mastery' | 'labs' | 'workspace' | 'ros' | 'math' | 'games' | 'projects' };
  if (!rawId && ['dashboard', 'paths', 'study', 'mastery', 'coach', 'labs', 'workspace', 'ros', 'games', 'projects'].includes(page)) {
    return { page: page as 'dashboard' | 'paths' | 'study' | 'mastery' | 'coach' | 'labs' | 'workspace' | 'ros' | 'games' | 'projects' };
  }
  if (!rawId) return { page: 'dashboard' };

  let id: string;
  try { id = decodeURIComponent(rawId); }
  catch { return { page: 'dashboard' }; }

  if (page === 'paths') {
    const path = paths.find((item) => pathSlug(item.name) === id);
    if (path) return { page: 'path', pathName: path.name };
  }
  if (page === 'labs') {
    const lab = labs.find(item => item.id === id);
    if (lab) return { page: 'lab', labId: lab.id };
  }
  if (page === 'lesson' && lessons.some((lesson) => lesson.id === id)) return { page: 'lesson', lessonId: id };
  if (page === 'games' && challenges.some((challenge) => challenge.id === id)) return { page: 'challenge', challengeId: id };
  if (page === 'projects' && projects.some((project) => project.id === id)) return { page: 'project', projectId: id };
  if (page === 'pillar' && ACADEMY_PILLARS.some((pillar) => pillar.id === id)) return { page: 'pillar', pillarId: id as PillarId };
  return { page: 'dashboard' };
}
