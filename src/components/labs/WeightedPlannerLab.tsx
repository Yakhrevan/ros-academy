import { useState } from 'react';
import { compareRoute, GOAL, PLANNER_MAPS, PLANNER_WIDTH, START } from './weightedPlanner';
import type { Algorithm } from './weightedPlanner';
import './weightedPlanner.css';

const algorithms: Algorithm[] = ['Dijkstra', 'A*'];

export function WeightedPlannerLab() {
  const [scene, setScene] = useState<keyof typeof PLANNER_MAPS>('warehouse');
  const [allowUnknown, setAllowUnknown] = useState(false);
  const grid = PLANNER_MAPS[scene];
  return (
    <section className="panel weighted-lab" aria-labelledby="weighted-title">
      <h2 id="weighted-title">A* vs Dijkstra lab</h2>
      <p>Compare two searches on the same grid. A longer route can be cheaper if it avoids expensive cells.</p>
      <div className="weighted-controls">
        <label><span>Planner scenario</span><select value={scene} onChange={(e) => setScene(e.target.value as keyof typeof PLANNER_MAPS)}>
          <option value="warehouse">Weighted warehouse aisle</option>
          <option value="unknownGate">Unknown gate</option>
        </select></label>
        <label><input type="checkbox" checked={allowUnknown} onChange={(e) => setAllowUnknown(e.target.checked)} /> Allow unknown cells (cost 3)</label>
      </div>
      <p>Moves: up/down/left/right. Cost to enter: open 1, rough 5, allowed unknown 3. Walls and blocked unknowns cannot be entered.</p>
      <div className="weighted-results">
        {algorithms.map((algorithm) => {
          const r = compareRoute(grid, algorithm, allowUnknown);
          return <section key={algorithm} aria-label={algorithm + ' result'}>
            <h3>{algorithm}</h3>
            <p role="status">{r.cost === null ? 'No path' : `Path cost: ${r.cost} · ${r.route.length-1} moves`}. Expanded: {r.expanded.size}.</p>
            <div className="weighted-grid" aria-hidden="true">
              {grid.join('').split('').map((tile, i) => (
                <span key={i} className={r.route.includes(i) ? 'weighted-path' : r.expanded.has(i) ? 'weighted-expanded' : tile === '#' ? 'weighted-wall' : ''}>
                  {i === START ? 'S' : i === GOAL ? 'G' : tile === '.' ? '·' : tile}
                </span>
              ))}
            </div>
            {r.route.length > 0 && <details><summary>Read route coordinates</summary><p>{r.route.map((i) => `(${i % PLANNER_WIDTH}, ${Math.floor(i / PLANNER_WIDTH)})`).join(' → ')}</p></details>}
          </section>;
        })}
      </div>
      <p>Green is the route; blue cells show other expansions. Expanded counts include the goal when reached. A* adds a lower-bound estimate to focus its search. Counts can vary by map and tie rule.</p>
    </section>
  );
}
