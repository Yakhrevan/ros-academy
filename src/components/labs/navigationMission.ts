import { shortestPath } from '../../simulators/practicalLabs';

export const missionStart = 14;
const goal = 20;
const width = 7;
export type MissionAction = 'scan' | 'plan' | 'step' | 'reset';
export type Mission = { scans: number; position: number; path: readonly number[]; status: string };

export const initialMission = (): Mission => ({ scans: 0, position: missionStart, path: [], status: 'Stop: scan before planning.' });

export function missionMap(scans: number): string[] {
  return [
    '#######',
    scans >= 2 ? '.......' : '???????',
    scans ? '...#..G' : '...?..G',
    '#######',
  ];
}

export function missionTransition(state: Mission, action: MissionAction): Mission {
  if (action === 'reset') return initialMission();
  if (state.position === goal) return state;
  if (action === 'scan') {
    const scans = Math.min(state.scans + 1, 2);
    if (state.scans === scans) return state;
    return { ...state, scans, path: [], status: scans === 1 ? 'Scan found a blocked aisle. Plan or scan again.' : 'Scan revealed a free bypass. Plan a new route.' };
  }
  const map = missionMap(state.scans);
  if (action === 'plan') {
    const path = shortestPath(map, state.position, goal).slice(1);
    return { ...state, path, status: path.length ? `Plan ready: ${path.length} steps.` : 'Stop: no path through known free cells.' };
  }
  const [next, ...path] = state.path;
  if (next === undefined) return { ...state, status: 'Stop: no active route.' };
  const adjacent = Math.abs(next % width - state.position % width) + Math.abs(Math.floor(next / width) - Math.floor(state.position / width)) === 1;
  if (!adjacent || !['.', 'G'].includes(map[Math.floor(next / width)]?.[next % width])) {
    return { ...state, path: [], status: 'Stop: next cell is not known free. Replan.' };
  }
  return { ...state, position: next, path, status: next === goal ? 'Dock reached.' : `Moved one cell. ${path.length} steps remain.` };
}
