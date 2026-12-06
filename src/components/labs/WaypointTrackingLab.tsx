import { useState } from 'react';
import { routePresets, trackWaypoints } from '../../simulators/waypointTracking';

type Route = keyof typeof routePresets;
const label: Record<Route,string> = { aisle: 'Straight aisle', corner: 'Two corners', loop: 'Square loop' };

export function WaypointTrackingLab() {
  const [route, setRoute] = useState<Route>('corner');
  const [heading, setHeading] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof trackWaypoints> | null>(null);
  const goals = routePresets[route];
  const points = [{x:0,y:0}, ...goals];
  const sx = (x: number) => 35 + 85 * x;
  const sy = (y: number) => 110 - 85 * y;
  return <section className="panel practical-card" aria-labelledby="waypoint-title">
    <span className="eyebrow">M5 · ROUTE TRACKING</span>
    <h2 id="waypoint-title">Differential-drive waypoint tracking</h2>
    <p>Choose a route and starting heading. The simulated rover slows near each waypoint and stops when all are within 6 cm in order, or after 40 seconds.</p>
    <p>Browser model only. No collision detection, obstacle avoidance, ROS, hardware, stored grades or XP.</p>
    <form onSubmit={event => { event.preventDefault(); setResult(trackWaypoints(goals, heading * Math.PI / 180)); }}>
      <div className="practical-controls">
        <div className="practical-control"><label htmlFor="tracking-route">Route</label>
          <select id="tracking-route" value={route} onChange={event => { setRoute(event.currentTarget.value as Route); setResult(null); }}>
            {(Object.keys(routePresets) as Route[]).map(key => <option key={key} value={key}>{label[key]}</option>)}
          </select></div>
        <div className="practical-control"><label htmlFor="tracking-heading">Starting heading</label>
          <select id="tracking-heading" value={heading} onChange={event => { setHeading(Number(event.currentTarget.value)); setResult(null); }}>
            {[-90,0,90,180].map(value => <option key={value} value={value}>{value}°</option>)}
          </select></div>
      </div>
      <div className="practical-actions">
        <button type="submit" className="button-primary">Track waypoints</button>
        <button type="button" className="button-secondary" onClick={() => { setRoute('corner'); setHeading(0); setResult(null); }}>Reset tracking</button>
      </div>
    </form>
    <div aria-live="polite" aria-atomic="true">{result ? <>
      <p>{result.completed ? 'Route complete' : 'Time limit reached'}: {result.accepted} / {goals.length} waypoints in {result.final.time.toFixed(2)} s.</p>
      <p>Peak cross-track error: {result.maxCrossTrack.toFixed(3)} m. Peak heading error to active waypoint: {(result.maxHeadingError * 180 / Math.PI).toFixed(1)}°.</p>
    </> : <p>Run tracking to compare the executed and reference routes.</p>}</div>
    {result && <><p>Dashed: reference segments. Solid: simulated trajectory. Numbered circles: waypoints.</p>
      <svg viewBox="0 0 240 140" width="100%" style={{ maxWidth: 420 }} role="img" aria-label="Reference route and simulated path">
        <polyline points={points.map(p => sx(p.x) + ',' + sy(p.y)).join(' ')} fill="none" stroke="#475569" strokeWidth="3" strokeDasharray="5 4"/>
        <polyline points={result.samples.map(p => sx(p.x) + ',' + sy(p.y)).join(' ')} fill="none" stroke="#006d84" strokeWidth="2"/>
        {goals.map((p,i) => <g key={i}><circle cx={sx(p.x)} cy={sy(p.y)} r="7" fill="#f3f7fb" stroke="#475569"/>
          <text x={sx(p.x)} y={sy(p.y)} textAnchor="middle" dominantBaseline="central" fill="#203d5d" fontSize="9">{i+1}</text></g>)}
      </svg></>}
  </section>;
}
