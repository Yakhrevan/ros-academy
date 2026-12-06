import { WaypointTrackingLab } from './WaypointTrackingLab';
import { WheelSpeedPidLab } from './WheelSpeedPidLab';
import { DifferentialDriveLab } from './DifferentialDriveLab';
import { useState } from 'react';
import { YawGyroLab } from './YawGyroLab';
import { evaluateLab, initialSettings, labs } from '../../simulators/practicalLabs';
import { UltrasonicLab } from './UltrasonicLab';
import type { Lab, LabId, Result } from '../../simulators/practicalLabs';
import { LidarLab } from './LidarLab';
import './practicalLabs.css';
import { AckermannLab } from './AckermannLab';
import { MecanumDriveLab } from './MecanumDriveLab';
import { WeightedPlannerLab } from './WeightedPlannerLab';
import { SweptCollisionLab } from './SweptCollisionLab';
import { OccupancyMappingLab } from './OccupancyMappingLab';

const gridClasses: Record<string, string> = { '#':'wall', '?':'unknown', '*':'path', S:'start', G:'goal', '.':'free' };
const gridLabels: Record<string, string> = { S: 'Start', G: 'Goal', '#': 'Occupied', '?': 'Unknown', '*': 'Path', '.': 'Free' };
function LabPanel({ lab, onPass }: { lab: Lab; onPass: (id: LabId) => void }) {
  const [settings, setSettings] = useState(() => initialSettings(lab));
  const [result, setResult] = useState<Result | null>(null);
  const [runs, setRuns] = useState(0);
  return <article className="panel practical-lab">
    <span className="eyebrow">ENGINEERING EXERCISE</span>
    <h2>{lab.title}</h2>
    <p>{lab.concept}</p>
    <div className="practical-goal"><b>Mission</b><p>{lab.goal}</p></div>
    <form onSubmit={event => {
      event.preventDefault();
      const next = evaluateLab(lab, settings);
      setResult(next);
      setRuns(n => n + 1);
      if (next.passed) onPass(lab.id);
    }}>
      <div className="practical-controls">
        {lab.controls.map(c => <div className="practical-control" key={c.key}>
          <label htmlFor={`${lab.id}-${c.key}`}>{c.label}</label>
          <select id={`${lab.id}-${c.key}`} value={settings[c.key]} onChange={event => {
            setSettings(prev => ({ ...prev, [c.key]: event.target.value }));
            setResult(null);
          }}>{c.options.map(option => <option key={option} value={option}>{option}</option>)}</select>
        </div>)}
      </div>
      <div className="practical-actions">
        <button type="submit" className="button-primary">Run simulation</button>
        <button type="button" className="button-secondary" onClick={() => {
          setSettings(initialSettings(lab)); setResult(null); setRuns(0);
        }}>Reset configuration</button>
        <small>Runs: {runs}</small>
      </div>
    </form>
    <section className="practical-result" aria-live="polite" aria-atomic="true">
      {result ? <>
        <strong className={result.passed ? 'practical-pass' : 'practical-retry'}>{result.passed ? 'Mission passed' : 'Mission not yet passed'}</strong>
        <h3>{result.summary}</h3>
        {result.grid && <div className="practical-grid" role="img" aria-label={'Occupancy grid: ' + result.grid.map(row => [...row].map(c => gridLabels[c]).join(', ')).join('; ')}>
          {result.grid.flatMap((row,y) => [...row].map((c,x) => <span key={y + ':' + x} className={'cell-' + (gridClasses[c] ?? 'free')} aria-hidden="true">{c}</span>))}
        </div>}
        <ol>{result.trace.map((line,index) => <li key={index}>{line}</li>)}</ol>
      </> : <p>Configure the inputs and run the simulation to see the result.</p>}
    </section>
    <h3>ROS 2 Humble reference commands</h3>
    <p>Illustrative commands for a correctly configured ROS environment. They are not executed by this browser.</p>
    <pre className="practical-command"><code>{lab.command}</code></pre>
  </article>;
}
export default function PracticalLabs({ selectedId, onSelect }: { selectedId: LabId | null; onSelect: (id: LabId | null) => void }) {
  const [passed, setPassed] = useState<LabId[]>([]);
  const selected = labs.find(lab => lab.id === selectedId);
  const mission = ['pubsub','qos','tf2','navigation','debug'] as const;
  const missionCount = mission.filter(id => passed.includes(id)).length;
  return <section className="practical-workspace">
    <div className="page-heading">
      <span className="eyebrow">M4 · ROS 2 HUMBLE / UBUNTU 22.04</span>
      <h1>Practical ROS 2 labs</h1>
      <p>Configure, simulate, inspect results and retry. These deterministic browser exercises do not run ROS, Gazebo, Nav2, SLAM or real hardware.</p>
    </div>
    {!selected && <AckermannLab />}
    <div className="panel practical-progress">
      <div><b>{passed.length} / {labs.length} labs passed this session</b><progress value={passed.length} max={labs.length} aria-label="Session lab progress"/></div>
      <div><b>AMR integration exercise: {missionCount} / {mission.length}</b><p>Pass pub/sub, QoS, TF2, navigation and debugging in any order.</p></div>
      <p>Session-only results; leaving the workspace or reloading resets them. No XP, course completion, or M3 mastery evidence is awarded.</p>
    </div>
    {!selected && <MecanumDriveLab />}
    {selected ? <>
      <button className="button-secondary practical-back" onClick={() => onSelect(null)}>All practical labs</button>
      <LabPanel key={selected.id} lab={selected} onPass={id => setPassed(prev => prev.includes(id) ? prev : [...prev,id])}/>
    </> : <div className="practical-cards">
      {labs.map((lab,index) => <article className="panel practical-card" key={lab.id}>
        <span className="eyebrow">LAB {String(index+1).padStart(2,'0')} · {passed.includes(lab.id) ? 'PASSED THIS SESSION' : 'PRACTICE'}</span>
        <h2>{lab.title}</h2><p>{lab.concept}</p>
        <button className="button-secondary" onClick={() => onSelect(lab.id)}>Open {lab.title}</button>
      </article>)}
    </div>}
    {!selected && <LidarLab />}
    {!selected && <><DifferentialDriveLab /><WheelSpeedPidLab /></>}
    {!selected && <DifferentialDriveLab />}
    {!selected && <UltrasonicLab />}
    {!selected && <YawGyroLab />}
    {!selected && <WaypointTrackingLab />}
    {!selected && <WeightedPlannerLab />}
    {!selected && <SweptCollisionLab />}
    {!selected && <OccupancyMappingLab />}
  </section>;
}
