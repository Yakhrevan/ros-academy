import { useState } from 'react';
import { simulateAckermann } from '../../simulators/ackermann';

const initial = { speed: 0.4, wheelbase: 0.4, steeringDeg: 30, duration: 2 };
const controls = [
  ['speed', 'Rear-axle speed (m/s)', -0.6, 0.6, 0.1],
  ['steeringDeg', 'Steering angle (degrees)', -35, 35, 5],
  ['wheelbase', 'Wheelbase (m)', 0.2, 0.8, 0.1],
] as const;
const fmt = (v: number) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);
const deg = (radians: number) => (radians * 180 / Math.PI).toFixed(1);

export function AckermannLab() {
  const [input, setInput] = useState(initial);
  const [result, setResult] = useState<ReturnType<typeof simulateAckermann> | null>(null);
  const scale = result ? 66 / Math.max(0.2, ...result.samples.flatMap(p => [Math.abs(p.x),Math.abs(p.y)])) : 1;
  const sx = (y: number) => 110 - y * scale;
  const sy = (x: number) => 86 - x * scale;

  return <section className="panel practical-card" aria-labelledby="ackermann-title">
    <span className="eyebrow">M5 · CAR-LIKE STEERING</span>
    <h2 id="ackermann-title">Ackermann steering geometry</h2>
    <p>Change wheelbase, speed and steering. The inner front wheel turns more tightly than the outer wheel. Unlike Mecanum drive, this rear-axle model cannot strafe or turn in place.</p>
    <p>Two simulated seconds, fixed 0.22 m track and ideal no-slip geometry. No ROS runtime, hardware or saved grades.</p>
    <form onSubmit={event => {event.preventDefault();setResult(simulateAckermann(input));}}>
      <div className="practical-controls">{controls.map(([key,label,min,max,step]) => <div className="practical-control" key={key}>
        <label htmlFor={'ackermann-' + key}>{label}</label>
        <input id={'ackermann-' + key} type="range" min={min} max={max} step={step} value={input[key]} onChange={event => {
          setInput({...input,[key]:event.currentTarget.valueAsNumber});setResult(null);
        }}/>
        <span aria-hidden="true">{input[key]}</span>
      </div>)}</div>
      <div className="practical-actions">
        <button type="submit" className="button-primary">Simulate Ackermann</button>
        <button type="button" className="button-secondary" onClick={() => {setInput(initial);setResult(null);}}>Reset Ackermann</button>
      </div>
    </form>
    <div aria-live="polite" aria-atomic="true">{result ? <>
      <p>Rear-axle radius: {result.radius === null ? 'straight (unbounded)' : fmt(result.radius) + ' m'}. Minimum radius at 35°: {fmt(result.minRadius)} m.</p>
      <p>Front steering angles: left {deg(result.leftWheel)}°, right {deg(result.rightWheel)}°.</p>
      <p>Final pose: x {fmt(result.pose.x)} m, y {fmt(result.pose.y)} m, yaw {fmt(result.pose.heading)} rad.</p>
    </> : <p>Simulate to compare front steering angles and rear-axle pose.</p>}</div>
    {result && <svg viewBox="0 0 220 172" width="100%" style={{maxWidth:360}} role="img" aria-label="Ackermann rear-axle trajectory and final heading">
      <path d="M110 5V167 M5 86H215" stroke="#8197a9" fill="none"/>
      <polyline points={result.samples.map(p => sx(p.y)+','+sy(p.x)).join(' ')} fill="none" stroke="#006d84" strokeWidth="3"/>
      <circle cx={sx(result.pose.y)} cy={sy(result.pose.x)} r="4" fill="#006d84"/>
      <line x1={sx(result.pose.y)} y1={sy(result.pose.x)} x2={sx(result.pose.y)-12*Math.sin(result.pose.heading)} y2={sy(result.pose.x)-12*Math.cos(result.pose.heading)} stroke="#a73900" strokeWidth="3"/>
    </svg>}
  </section>;
}
