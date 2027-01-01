import { useState } from 'react';
import { Download, Play, RotateCcw } from 'lucide-react';
import {
  simulateTrajectory,
  type FaultInjectionMode,
  type RobotPlatformType,
} from '../../simulators/advancedSim';

const PLATFORMS: readonly { id: RobotPlatformType; label: string }[] = [
  { id: 'differential', label: 'Differential Drive' },
  { id: 'skid-steer', label: 'Skid-Steer (4WD)' },
  { id: 'tricycle', label: 'Tricycle' },
  { id: 'ackermann', label: 'Ackermann Car-like' },
  { id: 'mecanum', label: 'Mecanum Holonomic' },
  { id: 'omni-3', label: '3-Wheel Omni' },
  { id: 'swerve', label: '4-Wheel Swerve' },
  { id: 'forklift-amr', label: 'Industrial Forklift AMR' },
];

export default function AdvancedSimView() {
  const [platform, setPlatform] = useState<RobotPlatformType>('differential');
  const [linearCmdMps, setLinearCmdMps] = useState(0.8);
  const [lateralCmdMps, setLateralCmdMps] = useState(0.3);
  const [angularCmdRadps, setAngularCmdRadps] = useState(0.25);
  const [noiseStdM, setNoiseStdM] = useState(0.05);
  const [wheelSlipRatio, setWheelSlipRatio] = useState(0.12);
  const [fault, setFault] = useState<FaultInjectionMode>('none');
  const [seed, setSeed] = useState(42);

  const result = simulateTrajectory({
    platform,
    linearCmdMps,
    lateralCmdMps,
    angularCmdRadps,
    durationSec: 6,
    dtSec: 0.1,
    seed,
    noiseStdM,
    wheelSlipRatio,
    fault,
  });

  const toSvg = (x: number, y: number) => `${140 + x * 24},${140 - y * 24}`;
  const truePoints = result.frames.map((f) => toSvg(f.trueX, f.trueY)).join(' ');
  const odomPoints = result.frames.map((f) => toSvg(f.odomX, f.odomY)).join(' ');

  const exportTrace = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sim_trace_${platform}_seed${seed}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="math-lab" aria-label="Advanced Multi-Platform Simulation">
      <div className="page-heading">
        <span className="eyebrow">M17 · ADVANCED SIMULATION · NOISE, SLIP &amp; FAULT INJECTION</span>
        <h1>Multi-Drive Trajectory &amp; Fault Lab</h1>
        <p>
          Compare ground-truth kinematics against noisy/faulted odometry across 8 robot platforms with deterministic seeded replay. Native Gazebo/Isaac GPU simulation runs via connected backends.
        </p>
      </div>

      <div className="math-grid">
        <article className="panel">
          <h2>Platform &amp; Fault Configuration</h2>
          <div className="math-controls">
            <label>
              <span>Robot Platform</span>
              <select value={platform} onChange={(e) => setPlatform(e.target.value as RobotPlatformType)}>
                {PLATFORMS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Fault Injection</span>
              <select value={fault} onChange={(e) => setFault(e.target.value as FaultInjectionMode)}>
                <option value="none">None (Nominal)</option>
                <option value="encoder-stall">Encoder Stall (40%–70% window)</option>
                <option value="lidar-dropout">LiDAR Dropout</option>
                <option value="steering-bias">Steering / Yaw Bias</option>
              </select>
            </label>
            <label><span>Linear Velocity (m/s): <b>{linearCmdMps.toFixed(2)}</b></span><input type="range" min="0" max="1.5" step="0.05" value={linearCmdMps} onChange={(e) => setLinearCmdMps(Number(e.target.value))} /></label>
            <label><span>Lateral Velocity (m/s): <b>{lateralCmdMps.toFixed(2)}</b></span><input type="range" min="-0.8" max="0.8" step="0.05" value={lateralCmdMps} onChange={(e) => setLateralCmdMps(Number(e.target.value))} /></label>
            <label><span>Angular Velocity (rad/s): <b>{angularCmdRadps.toFixed(2)}</b></span><input type="range" min="-0.8" max="0.8" step="0.05" value={angularCmdRadps} onChange={(e) => setAngularCmdRadps(Number(e.target.value))} /></label>
            <label><span>Wheel Slip Ratio: <b>{(wheelSlipRatio * 100).toFixed(0)}%</b></span><input type="range" min="0" max="0.5" step="0.02" value={wheelSlipRatio} onChange={(e) => setWheelSlipRatio(Number(e.target.value))} /></label>
            <label><span>Odometry Noise σ (m): <b>{noiseStdM.toFixed(2)}</b></span><input type="range" min="0" max="0.25" step="0.01" value={noiseStdM} onChange={(e) => setNoiseStdM(Number(e.target.value))} /></label>
          </div>
          <div className="pillar-status-actions" style={{ marginTop: 12 }}>
            <button type="button" className="button-primary" onClick={() => setSeed((s) => s + 1)}>
              <Play size={14} /> New Seed ({seed})
            </button>
            <button type="button" className="button-secondary" onClick={exportTrace}>
              <Download size={14} /> Export Trace JSON
            </button>
            <button type="button" className="button-secondary" onClick={() => { setFault('none'); setSeed(42); }}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </article>

        <article className="panel">
          <h2>True Trajectory vs Estimated Odometry</h2>
          <svg className="math-arm-svg" viewBox="0 0 280 280" role="img" aria-label="True vs odometry trajectory">
            <line x1="20" y1="140" x2="260" y2="140" className="arm-axis" />
            <line x1="140" y1="20" x2="140" y2="260" className="arm-axis" />
            <polyline fill="none" stroke="#10b981" strokeWidth="3" points={truePoints} />
            <polyline fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3" points={odomPoints} />
          </svg>
          <div className="math-readout">
            <div><span>Path Length (True)</span><b>{result.pathLengthM.toFixed(3)} m</b></div>
            <div><span>Final Drift Error</span><b>{result.finalErrorM.toFixed(3)} m</b></div>
            <div><span>Frames Recorded</span><b>{result.frames.length} (seed={seed})</b></div>
          </div>
        </article>
      </div>
    </section>
  );
}
