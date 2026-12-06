import { useState } from 'react';
import { simulateWheelSpeed, speedDefaults } from '../../simulators/wheelSpeedPid';

const knobs = [
  ['target', 'Target speed (rad/s)', 0, 10, 1],
  ['load', 'Normalized load at 2 seconds', 0, 0.5, 0.05],
  ['kp', 'Proportional gain', 0, 0.5, 0.01],
  ['ki', 'Integral gain', 0, 1, 0.05],
  ['kd', 'Derivative gain', 0, 0.05, 0.005],
] as const;

export function WheelSpeedPidLab() {
  const [settings, setSettings] = useState(speedDefaults);
  const [result, setResult] = useState<{ controlled: ReturnType<typeof simulateWheelSpeed>; open: ReturnType<typeof simulateWheelSpeed> } | null>(null);

  return <section className="panel practical-card" aria-labelledby="speed-pid-title">
    <span className="eyebrow">M5 · CLOSED-LOOP CONTROL</span>
    <h2 id="speed-pid-title">Wheel-speed PID feedback</h2>
    <p>Compare PID feedback with open loop at the same target and load. The load starts at 2 seconds; increase it to see when limited actuator effort makes the target unreachable.</p>
    <p>Browser-only teaching model: one idealized wheel, forward motion only, no hardware, saved progress or controller tuning for a real robot.</p>
    <form onSubmit={event => {
      event.preventDefault();
      setResult({ controlled: simulateWheelSpeed(settings), open: simulateWheelSpeed({ ...settings, feedback: false }) });
    }}>
      <div className="practical-controls">
        {knobs.map(([key, label, min, max, step]) => <div className="practical-control" key={key}>
          <label htmlFor={'speed-' + key}>{label}</label>
          <input id={'speed-' + key} type="range" min={min} max={max} step={step} value={settings[key]} onChange={event => {
            setSettings({ ...settings, [key]: event.currentTarget.valueAsNumber }); setResult(null);
          }}/>
          <span aria-hidden="true">{settings[key]}</span>
        </div>)}
      </div>
      <div className="practical-actions">
        <button type="submit" className="button-primary">Compare speed control</button>
        <button type="button" className="button-secondary" onClick={() => { setSettings(speedDefaults); setResult(null); }}>Reset speed control</button>
      </div>
    </form>
    <div aria-live="polite" aria-atomic="true">{result ? <>
      <p>PID final speed: {result.controlled.finalSpeed.toFixed(2)} rad/s. Open-loop final speed: {result.open.finalSpeed.toFixed(2)} rad/s.</p>
      <p>RMS speed error after load: PID {result.controlled.rmsAfterLoad.toFixed(2)} rad/s; open loop {result.open.rmsAfterLoad.toFixed(2)} rad/s.</p>
    </> : <p>Run the comparison to see the speed response.</p>}</div>
    {result && <>
      <p>Plot: solid PID, dashed open loop, horizontal dotted target, vertical dotted load onset. Time: 0–6 s; speed: 0–12 rad/s.</p>
      <svg viewBox="0 0 260 152" width="100%" style={{ maxWidth: 420 }} role="img" aria-label="PID and open-loop wheel speed with target and load onset">
        <path d="M10 10V142H250" fill="none" stroke="#8197a9"/>
        <path d={`M10 ${142 - settings.target * 11}H250 M90 10V142`} fill="none" stroke="#475569" strokeDasharray="2 3"/>
        <polyline points={result.controlled.samples.map(p => (10 + p.time * 40) + ',' + (142 - p.speed * 11)).join(' ')} fill="none" stroke="#006d84" strokeWidth="3"/>
        <polyline points={result.open.samples.map(p => (10 + p.time * 40) + ',' + (142 - p.speed * 11)).join(' ')} fill="none" stroke="#a73900" strokeWidth="2" strokeDasharray="5 4"/>
      </svg>
    </>}
  </section>;
}
