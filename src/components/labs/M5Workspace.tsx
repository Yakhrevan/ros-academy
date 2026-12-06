import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Radar, Route, Settings2 } from 'lucide-react';
import { DifferentialDriveLab } from './DifferentialDriveLab';
import { WheelSpeedPidLab } from './WheelSpeedPidLab';
import { WaypointTrackingLab } from './WaypointTrackingLab';
import { MecanumDriveLab } from './MecanumDriveLab';
import { AckermannLab } from './AckermannLab';
import { LidarLab } from './LidarLab';
import { YawGyroLab } from './YawGyroLab';
import { UltrasonicLab } from './UltrasonicLab';
import { SweptCollisionLab } from './SweptCollisionLab';
import { OccupancyMappingLab } from './OccupancyMappingLab';
import { WeightedPlannerLab } from './WeightedPlannerLab';
import { IntegratedNavigationLab } from './IntegratedNavigationLab';
import './m5Workspace.css';

const groups = [
  { title: 'Motion & control', icon: Settings2, labs: [
    { name:'Differential drive & odometry', detail:'Drive geometry and encoders', Lab:DifferentialDriveLab },
    { name:'Wheel-speed PID', detail:'Feedback under load', Lab:WheelSpeedPidLab },
    { name:'Waypoint tracking', detail:'Follow a sequence of targets', Lab:WaypointTrackingLab },
    { name:'Mecanum drive', detail:'Strafe, turn and combine motion', Lab:MecanumDriveLab },
    { name:'Ackermann steering', detail:'Front-wheel angles and radius', Lab:AckermannLab },
  ]},
  { title: 'Sensors & mapping', icon: Radar, labs: [
    { name:'2D LiDAR', detail:'Cast beams and inspect returns', Lab:LidarLab },
    { name:'Yaw gyro', detail:'See bias accumulate into drift', Lab:YawGyroLab },
    { name:'Ultrasonic echo', detail:'Cone width and round-trip time', Lab:UltrasonicLab },
    { name:'Occupancy mapping', detail:'Reveal unknown space from two views', Lab:OccupancyMappingLab },
  ]},
  { title: 'Planning & navigation', icon: Route, labs: [
    { name:'Swept collision', detail:'Check more than just endpoints', Lab:SweptCollisionLab },
    { name:'A* vs Dijkstra', detail:'Compare path cost and search effort', Lab:WeightedPlannerLab },
    { name:'Integrated navigation', detail:'Scan, plan, step and dock', Lab:IntegratedNavigationLab },
  ]},
];

export function M5Workspace() {
  const [lab, setLab] = useState<string | null>(null);
  const [view, setView] = useState<'front' | 'side' | 'rear'>('front');
  const modelPath = import.meta.env.BASE_URL + 'models/amr/';
  const focusPending = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const choice = groups.flatMap((group) => group.labs).find((item) => item.name === lab);
  useEffect(() => {
    if (focusPending.current) {
      panel.current?.focus();
      focusPending.current = false;
    }
  }, [lab]);
  function navigate(name: string | null) {
    if (name === lab) return;
    focusPending.current = true;
    setLab(name);
  }
  return <section className="m5-workspace" aria-labelledby="m5-title">
    <header className="m5-banner">
      <div><span>MODULE 05 / SIMULATION</span><h2 id="m5-title">Robot Simulation Studio</h2>
      <p>Start with one subsystem. Bring motion, sensing and planning together in the warehouse mission.</p></div>
      <div className="m5-banner-meta"><b>12 LABS</b><span>BROWSER SIMULATION</span></div>
    </header>
    {!choice && <section className="m5-model" aria-label="Industrial AMR model">
      <div><span className="m5-model-kicker">WAREHOUSE AMR / REFERENCE MODEL</span>
        <h3>Meet the studio robot</h3>
        <p>Inspect the robot from three angles. This visual asset is separate from the geometry used in the simulation exercises.</p>
        <div className="m5-model-views" role="group" aria-label="Robot viewing angle">
          {(['front','side','rear'] as const).map((angle) => <button key={angle} type="button" className="button-secondary" onClick={() => setView(angle)} aria-pressed={view === angle}>{angle}</button>)}
        </div>
        <a href={modelPath + 'industrial-amr.glb'} download>Download 3D model (.glb)</a>
      </div>
      <img src={modelPath + view + '.webp'} width="480" height="360" alt={view + ' angle of the industrial mobile robot'} />
    </section>}
    <div className="m5-view" ref={panel} tabIndex={-1} aria-label={choice ? choice.name : 'Simulation lab catalog'}>
      {choice ? <>
        <button type="button" className="button-secondary m5-return" onClick={() => navigate(null)}><ArrowLeft size={17} aria-hidden="true" /> All simulation labs</button>
        <choice.Lab />
      </> : <div className="m5-catalog">{groups.map(({ title, icon: Icon, labs }) =>
        <section key={title} aria-label={title}>
          <h3><Icon size={18} aria-hidden="true" />{title}</h3>
          <ul>{labs.map((item) => <li key={item.name}><button type="button" aria-label={`Open simulation: ${item.name}`} onClick={() => navigate(item.name)}>
            <span><b>{item.name}</b><small>{item.detail}</small></span><ArrowUpRight size={16} aria-hidden="true" />
          </button></li>)}</ul>
        </section>
      )}</div>}
    </div>
  </section>;
}
