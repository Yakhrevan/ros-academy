import { useState } from 'react';
import { projectEvidence } from '../../data/projectEvidence';
import type { EvidenceProject } from '../../data/projectEvidence';
import { runProjectBench } from './projectBench';
import type { Trial } from './projectBench';
import source from './projectBench.ts?raw';
import './projectBench.css';

export function ProjectEvidenceBench({id}:{id:EvidenceProject}) {
  const plan=projectEvidence[id];
  const [trial,setTrial]=useState<Trial>('baseline');
  const [result,setResult]=useState<ReturnType<typeof runProjectBench>|null>(null);
  return <section className="panel project-bench" aria-labelledby="project-bench-title">
    <span className="eyebrow">M07 / EVIDENCE BENCH</span>
    <h2 id="project-bench-title">{plan.name}</h2>
    <div className="project-bench-facts">
      <div><h3>Requirement</h3><p>{plan.requirement}</p></div>
      <div><h3>Architecture</h3><p>{plan.architecture}</p></div>
      <div><h3>Assumptions</h3><p>{plan.assumptions}</p></div>
      <div><h3>Acceptance criterion</h3><p>{plan.acceptance}</p></div>
    </div>
    <p>Run the nominal fixture, then replay the injected fault. Compare the evidence before you change your design.</p>
    <div className="project-bench-controls">
      <label>Evidence fixture <select value={trial} onChange={e=>{setTrial(e.target.value as Trial);setResult(null);}}>
        <option value="baseline">Nominal fixture</option><option value="fault">Injected fault</option>
      </select></label>
      <button className="button-secondary" type="button" onClick={()=>setResult(runProjectBench(id,trial))}>Run evidence check</button>
    </div>
    {trial==='fault'&&<p><strong>Debug prompt:</strong> {plan.fault}</p>}
    <p role="status">{result?`${result.nominal?'Nominal criterion met':'Fault detected'} · ${result.metric}. ${result.inference}`:'No fixture run yet.'}</p>
    <details><summary>Read runnable TypeScript source</summary><p>The exact fixture runner below imports the shared simulation models where applicable.</p><pre className="code-block"><code>{source}</code></pre></details>
    <p>Browser evidence only. Runs do not mark your manual checklist or verify hardware or ROS.</p>
  </section>;
}
