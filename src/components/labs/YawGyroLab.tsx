import { useState } from 'react';
import { GYRO_DEFAULTS, GYRO_STEP_SECONDS, simulateYawGyro } from './yawGyro';
import './yawGyro.css';

const degree = (angle: number) => `${Math.abs(angle) < 0.005 ? '0.00' : angle.toFixed(2)}°`;

export function YawGyroLab() {
  const [inputs, setInputs] = useState(GYRO_DEFAULTS);
  const { yawRate, bias, duration } = inputs;
  const { measuredRate, frames, last, drift } = simulateYawGyro(yawRate, bias, duration);
  const span = Math.max(10, Math.abs(last.actual), Math.abs(last.estimate));
  const polyline = (key: 'actual' | 'estimate') =>
    frames.map((frame) => `${12 + frame.time / duration * 336},${84 - frame[key] / span * 70}`).join(' ');
  const fields = [
    { key: 'yawRate', label: 'True yaw rate (°/s)', min: -90, max: 90 },
    { key: 'bias', label: 'Gyro bias (°/s)', min: -10, max: 10 },
    { key: 'duration', label: 'Duration (s)', min: 1, max: 12 },
  ] as const;

  return (
    <section className="panel gyro-lab" aria-labelledby="gyro-title">
      <h2 id="gyro-title">Yaw gyro drift lab</h2>
      <p>Start with the robot stationary. A constant gyro bias can still make the estimated heading drift.</p>
      <div className="gyro-fields">
        {fields.map(({ key, label, min, max }) => <label key={key}>
          <span>{label}: {inputs[key]}</span>
          <input type="range" aria-label={label} min={min} max={max} step="1" value={inputs[key]}
            onChange={(event) => setInputs({ ...inputs, [key]: Number(event.target.value) })} />
        </label>)}
      </div>
      <button type="button" className="button-secondary" onClick={() => setInputs(GYRO_DEFAULTS)}>Reset gyro lab</button>
      <p>Measured rate = true rate + bias = {measuredRate}°/s. Integrate rate × time over {GYRO_STEP_SECONDS} s steps.</p>
      <p role="status">True yaw: {degree(last.actual)} · Estimated yaw: {degree(last.estimate)} · Drift: {degree(drift)}</p>
      <svg className="gyro-chart" viewBox="0 0 360 168" role="img" aria-label="True yaw and estimated yaw over time">
        <line x1="12" x2="348" y1="84" y2="84" stroke="#7c8b99" strokeWidth="1" />
        <polyline points={polyline('actual')} fill="none" stroke="#205b8e" strokeWidth="3.5" />
        <polyline points={polyline('estimate')} fill="none" stroke="#a24710" strokeWidth="2.5" strokeDasharray="5 4" />
      </svg>
      <p>Solid = true yaw; dashed = estimate. Time runs left to right; vertical scale is ±{span}°. Positive yaw is counterclockwise; angles are not wrapped.</p>
      <p>This is one idealized gyro axis, not a full IMU or a ROS measurement. No accelerometer, fusion or random noise is simulated.</p>
    </section>
  );
}
