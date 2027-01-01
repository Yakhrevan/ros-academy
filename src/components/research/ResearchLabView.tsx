import { useState } from 'react';
import { evaluateSimToRealTransfer, RESEARCH_GPU_REQUIREMENTS } from '../../features/research/aiRobotics';
import { evaluatePhysicalSafetyGate } from '../../features/hardware/physicalSafetyGate';

export default function ResearchLabView() {
  const [simRate, setSimRate] = useState(0.9);
  const [realRate, setRealRate] = useState(0.72);
  const [operatorId, setOperatorId] = useState('');
  const [estopVerified, setEstopVerified] = useState(false);
  const [wheelsClear, setWheelsClear] = useState(false);

  const gap = evaluateSimToRealTransfer(simRate, realRate);
  const gate = evaluatePhysicalSafetyGate({
    operatorId,
    estopVerified,
    wheelsRaisedOrClear: wheelsClear,
    watchdogTimeoutMs: 100,
    nativeAgentConnected: false,
  });

  return (
    <section className="math-lab" aria-label="AI Robotics Research and Physical Safety">
      <div className="page-heading">
        <span className="eyebrow">M26–M29 · AI RESEARCH · SIM-TO-REAL · PHYSICAL SAFETY GATE</span>
        <h1>Advanced AI Robotics &amp; Sim-to-Real Research</h1>
        <p>Evaluate sim-to-real transfer gaps, inspect optional GPU hardware requirements, and verify physical robot authorization gates.</p>
      </div>

      <div className="math-grid">
        <article className="panel">
          <h2>Sim-to-Real Transfer Gap</h2>
          <div className="math-controls">
            <label><span>Simulation Success: <b>{(simRate * 100).toFixed(0)}%</b></span><input type="range" min="0" max="1" step="0.02" value={simRate} onChange={(e) => setSimRate(Number(e.target.value))} /></label>
            <label><span>Real Bench Success: <b>{(realRate * 100).toFixed(0)}%</b></span><input type="range" min="0" max="1" step="0.02" value={realRate} onChange={(e) => setRealRate(Number(e.target.value))} /></label>
          </div>
          <div className="math-readout" style={{ marginTop: 12 }}>
            <div><span>Transfer Gap</span><b>{gap.transferGapPct.toFixed(1)}%</b></div>
          </div>
          <p className="muted" style={{ marginTop: 8 }}>{gap.recommendation}</p>
        </article>

        <article className="panel">
          <h2>M27 Physical Robot Safety Gate</h2>
          <div className="math-controls">
            <label><span>Operator ID</span><input type="text" value={operatorId} onChange={(e) => setOperatorId(e.target.value)} placeholder="operator-id" /></label>
            <label className="math-checkbox"><input type="checkbox" checked={estopVerified} onChange={(e) => setEstopVerified(e.target.checked)} /><span>Hardware E-Stop verified</span></label>
            <label className="math-checkbox"><input type="checkbox" checked={wheelsClear} onChange={(e) => setWheelsClear(e.target.checked)} /><span>Wheels raised / zone clear</span></label>
          </div>
          <div className="math-readout" style={{ marginTop: 12 }}>
            <div><span>Actuation Gate</span><b>{gate.authorized ? 'ARMED' : 'LOCKED'}</b></div>
          </div>
          {gate.blockers.length > 0 && (
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 11, color: 'var(--amber)' }}>
              {gate.blockers.map((b) => <li key={b}>{b}</li>)}
            </ul>
          )}
        </article>
      </div>

      <article className="panel">
        <h2>Optional GPU Research Modules</h2>
        <div className="math-readout">
          {RESEARCH_GPU_REQUIREMENTS.map((req) => (
            <div key={req.module}>
              <span>{req.module} ({req.backend})</span>
              <b>≥ {req.minVramGb} GB VRAM · {req.optionalNote}</b>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
