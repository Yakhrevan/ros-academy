import { useState } from 'react';
import { addObservation, emptyOccupancy, MAP_HEIGHT, MAP_WIDTH } from './occupancyMapping';
import './occupancyMapping.css';

export function OccupancyMappingLab() {
  const [map, setMap] = useState(emptyOccupancy);
  const count = (state: string) => map.filter((cell) => cell === state).length;
  return (
    <section className="panel mapping-lab" aria-labelledby="mapping-title">
      <h2 id="mapping-title">Occupancy mapping lab</h2>
      <p>Scan from each side of the aisle. A beam marks free cells up to its first obstacle. Space it never reaches stays unknown, not free.</p>
      <div className="mapping-actions">
        <button type="button" className="button-secondary" onClick={() => setMap((old) => addObservation(old, 'west'))}>Scan from west</button>
        <button type="button" className="button-secondary" onClick={() => setMap((old) => addObservation(old, 'east'))}>Scan from east</button>
        <button type="button" className="button-secondary" onClick={() => setMap(emptyOccupancy())}>Reset occupancy map</button>
      </div>
      <p id="mapping-legend">? unknown · F observed free · X occupied. West viewpoint (1, 2), east viewpoint (7, 2).</p>
      <table className="mapping-grid" aria-label="Observed occupancy map" aria-describedby="mapping-legend">
        <tbody>
          {Array.from({ length: MAP_HEIGHT }, (_, y) => <tr key={y}>
            {map.slice(y * MAP_WIDTH, (y + 1) * MAP_WIDTH).map((cell, x) => (
              <td key={x} className={`mapping-${cell}`} aria-label={`Cell ${x}, ${y}: ${cell}`}>
                {cell === 'unknown' ? '?' : cell === 'free' ? 'F' : 'X'}
              </td>
            ))}
          </tr>)}
        </tbody>
      </table>
      <p role="status">{count('free')} free · {count('occupied')} occupied · {count('unknown')} unknown</p>
      <p>Four ideal grid-aligned rays per scan, each up to four cells. The viewpoints are known and the scene is static. This lab does not perform SLAM or run ROS.</p>
    </section>
  );
}
