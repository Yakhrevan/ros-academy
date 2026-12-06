import { describe, expect, it } from 'vitest';
import { initialMission, missionMap, missionTransition } from './navigationMission';

describe('integrated navigation mission', () => {
  it('does not move through unknown space or a sensed wall', () => {
    let s = initialMission();
    for (const action of ['plan','step','scan','plan','step'] as const) s = missionTransition(s, action);
    expect(s.position).toBe(14);
    expect(s.path).toHaveLength(0);
    expect(s.status).toContain('Stop');
  });
  it('requires an explicit replan after scanning and reaches the dock only through known free cells', () => {
    let s = missionTransition(missionTransition(initialMission(), 'scan'), 'scan');
    expect(missionTransition(s, 'step').position).toBe(14);
    s = missionTransition(s, 'plan');
    expect(s.path).toHaveLength(8);
    while (s.path.length) {
      s = missionTransition(s, 'step');
      expect(['.', 'G']).toContain(missionMap(2).join('')[s.position]);
    }
    expect(s.status).toBe('Dock reached.');
    expect(missionTransition(s, 'reset')).toEqual(initialMission());
  });
  it('refuses stale or invalid moves into walls or nonadjacent cells', () => {
    const state = { ...initialMission(), position: 16, scans: 1 };
    for (const next of [17, 20]) {
      const stopped = missionTransition({ ...state, path: [next] }, 'step');
      expect(stopped.position).toBe(16);
      expect(stopped.path).toEqual([]);
    }
  });
});
