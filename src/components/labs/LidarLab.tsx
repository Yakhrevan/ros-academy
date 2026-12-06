import { useState } from 'react';
import { LIDAR_SCENES, simulateScan } from './lidarModel';
import './lidarLab.css';

export function LidarLab() {
  const [scene, setScene] = useState<keyof typeof LIDAR_SCENES>('aisle');
  const [heading, setHeading] = useState(0);
  const [maxRange, setMaxRange] = useState(5);
  const rectangles = LIDAR_SCENES[scene];
  const scan = simulateScan(heading, maxRange, rectangles);
  const forward = scan[6];
  const returns = scan.filter((beam) => beam.range !== null).length;

  return (
    <section className="panel lidar-lab" aria-labelledby="lidar-title">
      <h2 id="lidar-title">2D LiDAR scan lab</h2>
      <p>Rotate the sensor or shorten its range. A beam stops at the first obstacle; a dashed beam reached its range limit without a return.</p>
      <div className="lidar-controls">
        <label><span>LiDAR scene</span><select value={scene} onChange={(event) => setScene(event.target.value as keyof typeof LIDAR_SCENES)}>
          <option value="aisle">Warehouse aisle</option>
          <option value="occlusion">Near and far crates</option>
          <option value="clear">Empty floor</option>
        </select></label>
        <label><span>Sensor heading (°): {heading}</span><input aria-label="Sensor heading (°)" type="range" min="-180" max="180" step="15" value={heading} onChange={(event) => setHeading(Number(event.target.value))} /></label>
        <label><span>Maximum range (m): {maxRange}</span><input aria-label="Maximum range (m)" type="range" min="1" max="5" step="1" value={maxRange} onChange={(event) => setMaxRange(Number(event.target.value))} /></label>
      </div>
      <svg className="lidar-map" viewBox="-5.4 -5.4 10.8 10.8" role="img" aria-label="Top-down LiDAR beams and obstacles">
        <line x1="-5" x2="5" stroke="currentColor" opacity=".22" strokeWidth=".025" />
        <line y1="-5" y2="5" stroke="currentColor" opacity=".22" strokeWidth=".025" />
        <circle r={maxRange} fill="none" stroke="currentColor" opacity=".26" strokeWidth=".035" />
        {rectangles.map((box) => <rect key={box.minX} x={box.minX} y={-box.maxY} width={box.maxX - box.minX} height={box.maxY - box.minY} fill="currentColor" opacity=".28" />)}
        {scan.map((beam) => <g key={beam.bearing}>
          <line x2={beam.x} y2={-beam.y} stroke="currentColor" strokeWidth={beam.bearing === 0 ? .075 : .035} strokeDasharray={beam.range === null ? '.14 .1' : undefined} opacity={beam.bearing === 0 ? 1 : .65} />
          {beam.range !== null && <circle cx={beam.x} cy={-beam.y} r=".07" fill="currentColor" />}
        </g>)}
        <circle r=".13" fill="currentColor" />
      </svg>
      <p role="status">Forward beam: {forward.range === null ? 'No return' : forward.range.toFixed(2) + ' m'}. {returns} hits, {scan.length - returns} without a return.</p>
      <details>
        <summary>Read all 13 beam measurements</summary>
        <ul>{scan.map((beam) => <li key={beam.bearing}>{beam.bearing}°: {beam.range === null ? 'No return' : beam.range.toFixed(2) + ' m'}</li>)}</ul>
      </details>
      <p>Bearings are relative to the sensor: 0° is straight ahead, positive is counterclockwise. This ideal 2D model does not run ROS or simulate noise, reflectivity, or scan timing.</p>
    </section>
  );
}
