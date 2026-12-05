import { useState } from 'react';
import type { DriveInput } from '../../simulators/differentialDrive';
import { encoderResolutions, simulateEncoderOdometry } from '../../simulators/encoderOdometry';

const initial: DriveInput = { left: 4, right: 4, duration: 5 };
const fmt = (value: number) => (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3);

export function DifferentialDriveLab() {
  const [input, setInput] = useState(initial);
  const [resolution, setResolution] = useState(24);
  const [odometry, setOdometry] = useState<ReturnType<typeof simulateEncoderOdometry> | null>(null);
  const result = odometry?.ideal;
  const pointScale = odometry ? 75 / Math.max(0.2, ...[...odometry.ideal.samples, ...odometry.samples].flatMap(p => [Math.abs(p.x), Math.abs(p.y)])) : 1;
  const x = 130 + (result?.pose.x ?? 0) * pointScale;
  const y = 96 - (result?.pose.y ?? 0) * pointScale;
  const heading = result?.pose.heading ?? 0;

  return <section className="panel practical-card" aria-labelledby="drive-lab-title">
    <span className="eyebrow">M5 · ADVANCED SIMULATION</span>
    <h2 id="drive-lab-title">Differential-drive kinematics</h2>
    <p>Predict the path, then change wheel speeds and compare the simulated pose. Try equal speeds, opposite speeds, and a stopped inner wheel.</p>
    <p>Ideal rolling without slip, with 0.05 m wheel radius and 0.30 m track width. The browser does not run ROS or control hardware. Results are not saved or graded.</p>
    <form onSubmit={event => { event.preventDefault(); setOdometry(simulateEncoderOdometry(input, resolution)); }}>
      <div className="practical-controls">
        {([
          ['left', 'Left wheel speed (rad/s)', -12, 12],
          ['right', 'Right wheel speed (rad/s)', -12, 12],
          ['duration', 'Duration (s)', 0, 10],
        ] as const).map(([key, label, min, max]) => <label className="practical-control" key={key}>{label}
          <input type="range" min={min} max={max} step={1} value={input[key]} onChange={event => {
            setInput({ ...input, [key]: event.currentTarget.valueAsNumber });
            setOdometry(null);
          }}/>
          <span>{input[key]}</span>
        </label>)}
        <div className="practical-control">
          <label htmlFor="encoder-resolution">Encoder ticks per revolution</label>
          <select id="encoder-resolution" value={resolution} onChange={event => {
            setResolution(Number(event.currentTarget.value)); setOdometry(null);
          }}>
            {encoderResolutions.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
      </div>
      <div className="practical-actions">
        <button className="button-primary" type="submit">Simulate drive</button>
        <button className="button-secondary" type="button" onClick={() => { setInput(initial); setResolution(24); setOdometry(null); }}>Reset drive</button>
      </div>
    </form>
    <div aria-live="polite" aria-atomic="true">
      {result ? <p>Final pose: x {fmt(result.pose.x)} m, y {fmt(result.pose.y)} m, heading {fmt(heading)} rad.
        Linear speed {fmt(result.velocity)} m/s, turn rate {fmt(result.turnRate)} rad/s.</p> : <p>Simulate drive to see the final pose.</p>}
      {odometry && <>
        <p>Encoder estimate: x {fmt(odometry.pose.x)} m, y {fmt(odometry.pose.y)} m, heading {fmt(odometry.pose.heading)} rad.</p>
        <p>Wheel ticks: left {odometry.leftTicks}, right {odometry.rightTicks}. Position error {fmt(odometry.positionError)} m; heading error {fmt(odometry.headingError)} rad.</p>
      </>}
    </div>
    {odometry && <p>Plot: solid ideal path; dashed encoder estimate. Virtual ticks are rounded, with no slip or sensor noise.</p>}
    {result && odometry && <svg viewBox="0 0 260 192" width="100%" style={{ maxWidth: 360 }} role="img" aria-label="Simulated path and final heading, auto-scaled">
      <path d="M0 96H260 M130 0V192" fill="none" stroke="#8197a9"/>
      <polyline points={result.samples.map(p => (130 + p.x * pointScale) + ',' + (96 - p.y * pointScale)).join(' ')} fill="none" stroke="#006d84" strokeWidth="3"/>
      <polyline points={odometry.samples.map(p => (130 + p.x * pointScale) + ',' + (96 - p.y * pointScale)).join(' ')} fill="none" stroke="#a73900" strokeWidth="2" strokeDasharray="5 4"/>
      <circle cx={x} cy={y} r={4} fill="#006d84"/>
      <line x1={x} y1={y} x2={x + 12 * Math.cos(heading)} y2={y - 12 * Math.sin(heading)} stroke="#a73900" strokeWidth="3"/>
    </svg>}
  </section>;
}
