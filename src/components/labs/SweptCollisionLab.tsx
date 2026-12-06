import { useState } from 'react';
import { assessSweep, expandBox } from './sweptCollision';
import type { Box } from './sweptCollision';
import './sweptCollision.css';

const obstacle: Box = { min: [-0.5, -0.5], max: [0.5, 0.5] };

export function SweptCollisionLab() {
  const [offset, setOffset] = useState(0);
  const [halfWidth, setHalfWidth] = useState(0.3);
  const [reverse, setReverse] = useState(false);
  const start = reverse ? 2 : -2;
  const end = -start;
  const { endpointContact, first } = assessSweep([start, offset], [end, offset], halfWidth, [obstacle]);
  const expanded = expandBox(obstacle, halfWidth);
  const cy = -offset;
  return (
    <section className="panel sweep-lab" aria-labelledby="sweep-title">
      <h2 id="sweep-title">Swept collision lab</h2>
      <p>Checking only the start and finish can miss an obstacle in between. Slide the route sideways or change the square robot’s width.</p>
      <div className="sweep-controls">
        <label><span>Route offset (m): {offset.toFixed(1)}</span><input type="range" aria-label="Route offset (m)" min="-1.5" max="1.5" step="0.1" value={offset} onChange={(e) => setOffset(Number(e.target.value))} /></label>
        <label><span>Robot half-width (m): {halfWidth.toFixed(1)}</span><input type="range" aria-label="Robot half-width (m)" min="0.1" max="0.8" step="0.1" value={halfWidth} onChange={(e) => setHalfWidth(Number(e.target.value))} /></label>
        <button type="button" className="button-secondary" onClick={() => setReverse((v) => !v)}>Reverse route</button>
      </div>
      <svg className="sweep-map" viewBox="-3 -2.45 6 4.9" role="img" aria-label="Swept path, obstacle, expanded area, and start and finish footprints">
        <rect x={expanded.min[0]} y={-expanded.max[1]} width={1 + 2 * halfWidth} height={1 + 2 * halfWidth} fill="none" stroke="#9a4d1b" strokeWidth=".04" strokeDasharray=".12 .09" />
        <rect x="-0.5" y="-0.5" width="1" height="1" fill="#394b61" />
        <rect x={-2 - halfWidth} y={cy - halfWidth} width={4 + 2 * halfWidth} height={2 * halfWidth} fill="#2279aa" opacity=".19" />
        <line x1={start} x2={end} y1={cy} y2={cy} stroke="#103b69" strokeWidth=".045" />
        {[start, end].map((x, i) => <g key={x}>
          <rect x={x - halfWidth} y={cy - halfWidth} width={2 * halfWidth} height={2 * halfWidth} fill="none" stroke="#103b69" strokeWidth=".035" />
          <text x={x} y={cy + .07} textAnchor="middle" fontSize=".2" fill="#103b69">{i === 0 ? 'S' : 'F'}</text>
        </g>)}
        {first !== null && <circle cx={start + (end - start) * first} cy={cy} r=".095" fill="#9b281a" />}
      </svg>
      <p role="status">Endpoints: {endpointContact ? 'contact' : 'clear'}. Swept route: {first === null ? 'clear.' : `contact at ${(first * 100).toFixed(0)}% of the route.`}</p>
      <p>Dashed outline: obstacle expanded by the robot’s half-width. Touching counts as contact. S = start, F = finish. The square stays aligned with the map; this is not a physics or hardware safety check.</p>
    </section>
  );
}
