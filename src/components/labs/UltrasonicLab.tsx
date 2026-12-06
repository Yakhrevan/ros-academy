import { useState } from 'react';
import { BLIND_RANGE_M, measureEcho, SOUND_SPEED_MPS, ULTRASONIC_SCENES } from './ultrasonic';
import './ultrasonic.css';

const scale = 53;
function point(range: number, bearing: number) {
  const radians = bearing * Math.PI / 180;
  return [22 + range * scale * Math.cos(radians), 145 - range * scale * Math.sin(radians)];
}
function sector(range: number, fieldOfView: number) {
  return `M 22 145 L ${point(range, -fieldOfView / 2).join(' ')} A ${range * scale} ${range * scale} 0 0 0 ${point(range, fieldOfView / 2).join(' ')} Z`;
}

export function UltrasonicLab() {
  const [scene, setScene] = useState<keyof typeof ULTRASONIC_SCENES>('warehouse');
  const [width, setWidth] = useState(40);
  const [limit, setLimit] = useState(4);
  const reflectors = ULTRASONIC_SCENES[scene];
  const { rangeM, echoMs, timeoutMs } = measureEcho(reflectors, width, limit);

  return (
    <section className="panel ultrasonic-lab" aria-labelledby="ultrasonic-title">
      <h2 id="ultrasonic-title">Ultrasonic echo lab</h2>
      <p>Unlike a scan with many beams, this virtual sensor reports one distance from anywhere inside its cone.</p>
      <div className="ultrasonic-controls">
        <label><span>Ultrasonic scene</span><select value={scene} onChange={(event) => setScene(event.target.value as keyof typeof ULTRASONIC_SCENES)}>
          <option value="warehouse">Warehouse targets</option>
          <option value="offset">Off-axis target</option>
          <option value="empty">Empty floor</option>
        </select></label>
        <label><span>Full cone width (°): {width}</span><input type="range" aria-label="Full cone width (°)" min="10" max="80" step="10" value={width} onChange={(event) => setWidth(Number(event.target.value))} /></label>
        <label><span>Maximum range (m): {limit.toFixed(1)}</span><input type="range" aria-label="Echo maximum range (m)" min="0.5" max="4" step="0.5" value={limit} onChange={(event) => setLimit(Number(event.target.value))} /></label>
      </div>
      <svg className="ultrasonic-map" viewBox="0 0 250 290" role="img" aria-label="Detection cone, near blind region, and point reflectors">
        <path d={sector(limit, width)} fill="#c9e8fc" stroke="#275c84" strokeWidth="1.5" />
        <path d={sector(BLIND_RANGE_M, width)} fill="#d99d62" stroke="#89501c" />
        {reflectors.map(({ rangeM, bearingDeg }) => {
          const [x, y] = point(rangeM, bearingDeg);
          return <circle key={`${rangeM}:${bearingDeg}`} cx={x} cy={y} r="3" fill="#173d62" />;
        })}
        <circle cx="22" cy="145" r="2" fill="#173d62" />
      </svg>
      <p role="status">{rangeM === null || echoMs === null ? 'No return' : `Range: ${rangeM.toFixed(2)} m · Echo: ${echoMs.toFixed(2)} ms`}. Timeout: {timeoutMs.toFixed(2)} ms.</p>
      <p>Range = speed of sound ({SOUND_SPEED_MPS} m/s in this model) × round-trip time ÷ 2. Orange = near blind region (&lt; {BLIND_RANGE_M.toFixed(2)} m); points show targets, not sensor-reported bearings.</p>
      <p>Ideal point reflectors only. No material effects, blocking, multipath, or temperature variation. This lab does not run ROS or hardware.</p>
    </section>
  );
}
