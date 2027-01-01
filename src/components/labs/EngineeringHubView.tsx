import { useState } from 'react';
import { simulatePidStep } from '../../simulators/controlLab';
import { evaluateVelocityClearance } from '../../simulators/slamNavLab';
import { decodeMotorCanFrame, evaluateMcuWatchdog } from '../../features/labs/embeddedLab';
import { evaluateBmsTelemetry, evaluateSafetyInterlock } from '../../features/industry/industrialLabs';

type EngTab = 'control' | 'slam' | 'embedded' | 'industry';

export default function EngineeringHubView() {
  const [tab, setTab] = useState<EngTab>('control');

  // M19 Control
  const [kp, setKp] = useState(2.2);
  const [ki, setKi] = useState(3.5);
  const [kd, setKd] = useState(0.08);
  const [antiWindup, setAntiWindup] = useState(true);
  const pidRes = simulatePidStep({
    setpoint: 1.0,
    kp,
    ki,
    kd,
    dtSec: 0.02,
    durationSec: 3.0,
    uMin: -2.0,
    uMax: 2.0,
    loadDisturbance: 0.2,
    antiWindup,
  });

  // M20 SLAM / DWA
  const [candV, setCandV] = useState(0.6);
  const [candW, setCandW] = useState(0.35);
  const dwa = evaluateVelocityClearance(candV, candW, 1.1, 0.2, 0.25, 1.5);

  // M21 Embedded
  const [cmdAgeMs, setCmdAgeMs] = useState(40);
  const [estop, setEstop] = useState(false);
  const watchdog = evaluateMcuWatchdog(cmdAgeMs, 100, estop);
  const canDecoded = decodeMotorCanFrame({
    idHex: '0x181',
    dlc: 8,
    bytes: [0xf4, 0x01, 0x96, 0x00, estop ? 0x01 : 0x00, 0, 0, 0],
  });

  // M22 Industry
  const [packV, setPackV] = useState(48.2);
  const [cellTemp, setCellTemp] = useState(34);
  const [socPct, setSocPct] = useState(78);
  const [stoActive, setStoActive] = useState(true);
  const [plcOk, setPlcOk] = useState(true);
  const bms = evaluateBmsTelemetry({ packVoltageV: packV, currentAmps: 12.5, maxCellTempC: cellTemp, socPct });
  const safety = evaluateSafetyInterlock({ estopPressed: estop, stoActive, lidarSafetyZoneClear: true, plcHeartbeatOk: plcOk });

  return (
    <section className="math-lab" aria-label="Control, Embedded & Industrial Labs">
      <div className="page-heading">
        <span className="eyebrow">M19–M22 · CONTROL · SLAM · EMBEDDED · INDUSTRIAL</span>
        <h1>Control, Embedded &amp; Industrial Laboratories</h1>
        <p>Deterministic browser models for closed-loop PID, DWA clearance, CAN/watchdog firmware, and industrial BMS/STO interlocks.</p>
      </div>

      <div className="math-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'control'} className={tab === 'control' ? 'button-primary' : 'button-secondary'} onClick={() => setTab('control')}>M19 Control PID</button>
        <button role="tab" aria-selected={tab === 'slam'} className={tab === 'slam' ? 'button-primary' : 'button-secondary'} onClick={() => setTab('slam')}>M20 SLAM / DWA</button>
        <button role="tab" aria-selected={tab === 'embedded'} className={tab === 'embedded' ? 'button-primary' : 'button-secondary'} onClick={() => setTab('embedded')}>M21 Embedded CAN</button>
        <button role="tab" aria-selected={tab === 'industry'} className={tab === 'industry' ? 'button-primary' : 'button-secondary'} onClick={() => setTab('industry')}>M22 Industrial Safety</button>
      </div>

      {tab === 'control' && (
        <div className="math-grid">
          <article className="panel">
            <h2>Discrete PID &amp; Anti-Windup</h2>
            <div className="math-controls">
              <label><span>Kp: <b>{kp.toFixed(2)}</b></span><input type="range" min="0.2" max="6" step="0.1" value={kp} onChange={(e) => setKp(Number(e.target.value))} /></label>
              <label><span>Ki: <b>{ki.toFixed(2)}</b></span><input type="range" min="0" max="10" step="0.2" value={ki} onChange={(e) => setKi(Number(e.target.value))} /></label>
              <label><span>Kd: <b>{kd.toFixed(2)}</b></span><input type="range" min="0" max="0.5" step="0.02" value={kd} onChange={(e) => setKd(Number(e.target.value))} /></label>
              <label className="math-checkbox"><input type="checkbox" checked={antiWindup} onChange={(e) => setAntiWindup(e.target.checked)} /><span>Conditional anti-windup</span></label>
            </div>
          </article>
          <article className="panel">
            <h2>Step Response Metrics</h2>
            <div className="math-readout">
              <div><span>Max Overshoot</span><b>{pidRes.maxOvershootPct.toFixed(2)}%</b></div>
              <div><span>Steady-State Error</span><b>{pidRes.steadyStateError.toFixed(4)} m/s</b></div>
              <div><span>Samples Simulated</span><b>{pidRes.samples.length}</b></div>
            </div>
          </article>
        </div>
      )}

      {tab === 'slam' && (
        <div className="math-grid">
          <article className="panel">
            <h2>DWA Candidate Velocity</h2>
            <div className="math-controls">
              <label><span>Linear v (m/s): <b>{candV.toFixed(2)}</b></span><input type="range" min="0" max="1.2" step="0.05" value={candV} onChange={(e) => setCandV(Number(e.target.value))} /></label>
              <label><span>Angular ω (rad/s): <b>{candW.toFixed(2)}</b></span><input type="range" min="-1" max="1" step="0.05" value={candW} onChange={(e) => setCandW(Number(e.target.value))} /></label>
            </div>
          </article>
          <article className="panel">
            <h2>Obstacle Clearance (1.5 s Horizon)</h2>
            <div className="math-readout">
              <div><span>Trajectory Safe</span><b>{dwa.safe ? 'PASS' : 'COLLISION RISK'}</b></div>
              <div><span>Min Clearance</span><b>{dwa.minClearanceM.toFixed(3)} m</b></div>
            </div>
          </article>
        </div>
      )}

      {tab === 'embedded' && (
        <div className="math-grid">
          <article className="panel">
            <h2>MCU Watchdog &amp; E-Stop</h2>
            <div className="math-controls">
              <label><span>Command Age (ms): <b>{cmdAgeMs} ms</b></span><input type="range" min="0" max="250" step="10" value={cmdAgeMs} onChange={(e) => setCmdAgeMs(Number(e.target.value))} /></label>
              <label className="math-checkbox"><input type="checkbox" checked={estop} onChange={(e) => setEstop(e.target.checked)} /><span>Physical E-Stop Active</span></label>
            </div>
          </article>
          <article className="panel">
            <h2>SocketCAN Telemetry &amp; State</h2>
            <div className="math-readout">
              <div><span>Watchdog State</span><b>{watchdog}</b></div>
              <div><span>CAN Node ID</span><b>{canDecoded.nodeId}</b></div>
              <div><span>Measured Velocity</span><b>{canDecoded.velocityRadPerSec.toFixed(2)} rad/s</b></div>
              <div><span>Phase Current</span><b>{canDecoded.currentAmps.toFixed(2)} A</b></div>
            </div>
          </article>
        </div>
      )}

      {tab === 'industry' && (
        <div className="math-grid">
          <article className="panel">
            <h2>BMS &amp; PLC Safety Interlocks</h2>
            <div className="math-controls">
              <label><span>Pack Voltage (V): <b>{packV.toFixed(1)} V</b></span><input type="range" min="34" max="54" step="0.5" value={packV} onChange={(e) => setPackV(Number(e.target.value))} /></label>
              <label><span>Max Cell Temp (°C): <b>{cellTemp}°C</b></span><input type="range" min="20" max="70" step="1" value={cellTemp} onChange={(e) => setCellTemp(Number(e.target.value))} /></label>
              <label><span>State of Charge (%): <b>{socPct}%</b></span><input type="range" min="0" max="100" step="1" value={socPct} onChange={(e) => setSocPct(Number(e.target.value))} /></label>
              <label className="math-checkbox"><input type="checkbox" checked={stoActive} onChange={(e) => setStoActive(e.target.checked)} /><span>Drive STO Armed</span></label>
              <label className="math-checkbox"><input type="checkbox" checked={plcOk} onChange={(e) => setPlcOk(e.target.checked)} /><span>PLC Heartbeat OK</span></label>
            </div>
          </article>
          <article className="panel">
            <h2>Commissioning Status</h2>
            <div className="math-readout">
              <div><span>BMS State</span><b>{bms.state}</b></div>
              <div><span>Instant Power</span><b>{bms.powerWatts.toFixed(1)} W</b></div>
              <div><span>Safety Mode</span><b>{safety.mode}</b></div>
            </div>
            <p className="muted" style={{ marginTop: 10 }}>{safety.reason} {bms.reason}</p>
          </article>
        </div>
      )}
    </section>
  );
}
