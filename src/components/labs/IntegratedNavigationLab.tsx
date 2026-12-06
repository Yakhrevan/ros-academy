import { useState } from 'react';
import { missionMap, missionStart, missionTransition, initialMission } from './navigationMission';
import type { MissionAction } from './navigationMission';

const controls: [MissionAction, string][] = [['scan','Scan aisle'],['plan','Plan route'],['step','Execute one step'],['reset','Reset mission']];
export function IntegratedNavigationLab() {
  const [state, setState] = useState(initialMission);
  const map = missionMap(state.scans);
  return <section className="panel m5-mission" aria-labelledby="nav-mission-title">
    <h2 id="nav-mission-title">Integrated navigation mission</h2>
    <p>Deliver a virtual AMR to the dock. Scan the aisle, plan on known free cells, then step the robot along its route. A second scan can reveal a detour.</p>
    <div className="m5-actions">{controls.map(([action,label]) =>
      <button type="button" className="button-secondary" key={action} onClick={() => setState((old) => missionTransition(old, action))}>{label}</button>
    )}</div>
    <p role="status">{state.status} Position: ({state.position % 7}, {Math.floor(state.position / 7)}).</p>
    <div className="m5-map" role="img" aria-label={`Navigation map. Robot at column ${state.position % 7}, row ${Math.floor(state.position / 7)}. ${state.path.length ? 'Route available.' : 'No active route.'}`}>
      {map.join('').split('').map((cell,i) => <span key={i} data-cell={i === state.position ? 'robot' : state.path.includes(i) ? 'path' : cell}>
        {i === state.position ? 'R' : i === missionStart ? 'S' : cell === '.' ? '·' : cell}
      </span>)}
    </div>
    <p>R robot · G dock · ? unknown · # blocked. This grid exercise uses ideal observations and one-cell moves. It is not Nav2 or a hardware safety check.</p>
  </section>;
}
