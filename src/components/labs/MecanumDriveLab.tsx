import { useState } from 'react';
import { simulateMecanum } from '../../simulators/mecanumDrive';

const initial = { vx: 0, vy: 0.2, omega: 0 };
const controls = [
  ['vx', 'Forward speed (m/s)', 0.6, 0.1],
  ['vy', 'Leftward speed (m/s)', 0.6, 0.1],
  ['omega', 'Yaw rate (rad/s)', 2, 0.25],
] as const;
const fmt = (n: number) => (Math.abs(n) < 0.0005 ? 0 : n).toFixed(3);

export function MecanumDriveLab() {
  const [twist, setTwist] = useState(initial);
  const [result, setResult] = useState<ReturnType<typeof simulateMecanum> | null>(null);
  const plotScale = result ? 64 / Math.max(0.2, ...result.samples.flatMap(p => [Math.abs(p.x), Math.abs(p.y)])) : 1;
  // Top-down robot view: forward is up, and positive left is left on the drawing.
  const sx = (y: number) => 110 - y * plotScale;
  const sy = (x: number) => 86 - x * plotScale;
  return <section className="panel practical-card" aria-labelledby="mecanum-lab-title">
    <span className="eyebrow">M5 · OMNIDIRECTIONAL DRIVE</span>
    <h2 id="mecanum-lab-title">Mecanum drive kinematics</h2>
    <p>Try a pure strafe, turn, or mixed command. This ideal X-roller model uses +x forward, +y left, and positive yaw counterclockwise. Commands run for two simulated seconds.</p>
    <p>No physical robot, ROS runtime, wheel slip, or saved grades.</p>
    <form onSubmit={event => { event.preventDefault(); setResult(simulateMecanum(twist, 2)); }}>
      <div className="practical-controls">
        {controls.map(([key, label, max, step]) => <div className="practical-control" key={key}>
          <label htmlFor={'mecanum-' + key}>{label}</label>
          <input id={'mecanum-' + key} type="range" min={-max} max={max} step={step} value={twist[key]} onChange={event => {
            setTwist({...twist,[key]:event.currentTarget.valueAsNumber}); setResult(null);
          }}/>
          <span aria-hidden="true">{twist[key]}</span>
        </div>)}
      </div>
      <div className="practical-actions">
        <button type="submit" className="button-primary">Simulate Mecanum</button>
        <button type="button" className="button-secondary" onClick={() => {setTwist(initial);setResult(null);}}>Reset Mecanum</button>
      </div>
    </form>
    <div aria-live="polite" aria-atomic="true">{result ? <>
      <p>Wheel speeds (rad/s): FL {fmt(result.wheels.fl)}, FR {fmt(result.wheels.fr)}, RL {fmt(result.wheels.rl)}, RR {fmt(result.wheels.rr)}.</p>
      <p>Final pose: x {fmt(result.pose.x)} m, y {fmt(result.pose.y)} m, yaw {fmt(result.pose.heading)} rad.</p>
      <p>Realized twist: forward {fmt(result.realized.vx)} m/s, leftward {fmt(result.realized.vy)} m/s, yaw {fmt(result.realized.omega)} rad/s.</p>
      <p>{result.scale < 1 ? 'Wheel limit active: all wheel speeds reduced by the same factor.' : 'Wheel limit not active.'}</p>
    </> : <p>Simulate to see the wheel speeds and realized pose.</p>}</div>
    {result && <svg viewBox="0 0 220 172" width="100%" style={{maxWidth:360}} role="img" aria-label="Mecanum trajectory and final forward direction">
      <path d="M110 5V167 M5 86H215" stroke="#8197a9" fill="none"/>
      <polyline points={result.samples.map(p => sx(p.y)+','+sy(p.x)).join(' ')} fill="none" stroke="#006d84" strokeWidth="3"/>
      <circle cx={sx(result.pose.y)} cy={sy(result.pose.x)} r="4" fill="#006d84"/>
      <line x1={sx(result.pose.y)} y1={sy(result.pose.x)} x2={sx(result.pose.y)-12*Math.sin(result.pose.heading)} y2={sy(result.pose.x)-12*Math.cos(result.pose.heading)} stroke="#a73900" strokeWidth="3"/>
    </svg>}
  </section>;
}
