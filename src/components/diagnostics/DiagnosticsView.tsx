import { useState } from 'react';
import { Download } from 'lucide-react';
import { analyzeTopicStream, generateDiagnosticReportMarkdown } from '../../features/diagnostics/rosDiagnostics';

export default function DiagnosticsView() {
  const [scanDrop, setScanDrop] = useState(false);
  const [odomJitter, setOdomJitter] = useState(false);
  const [tfValid, setTfValid] = useState(true);

  const scanTs = scanDrop ? [0.0, 0.1, 0.35, 0.6, 0.85] : [0.0, 0.1, 0.2, 0.3, 0.4];
  const odomTs = odomJitter ? [0.0, 0.05, 0.04, 0.12, 0.18] : [0.0, 0.05, 0.1, 0.15, 0.2];

  const reports = [
    analyzeTopicStream('/scan', 10, scanTs),
    analyzeTopicStream('/odom', 20, odomTs),
    analyzeTopicStream('/imu/data', 50, [0.0, 0.02, 0.04, 0.06, 0.08]),
  ];

  const markdown = generateDiagnosticReportMarkdown(reports, tfValid);

  const exportMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ros_diagnostics_report.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="math-lab" aria-label="Robot Diagnostics">
      <div className="page-heading">
        <span className="eyebrow">M23 · ROBOT DIAGNOSTICS · ROSTOPIC HZ &amp; TF CONSISTENCY</span>
        <h1>ROS 2 Telemetry &amp; Bag Diagnostics</h1>
        <p>Inspect topic frequency, inter-message jitter, non-monotonic timestamps, and TF2 tree health, and export automated engineering reports.</p>
      </div>

      <div className="math-grid">
        <article className="panel">
          <h2>Fault Injection &amp; Stream Health</h2>
          <div className="math-controls">
            <label className="math-checkbox"><input type="checkbox" checked={scanDrop} onChange={(e) => setScanDrop(e.target.checked)} /><span>Inject /scan rate drop</span></label>
            <label className="math-checkbox"><input type="checkbox" checked={odomJitter} onChange={(e) => setOdomJitter(e.target.checked)} /><span>Inject non-monotonic /odom timestamp</span></label>
            <label className="math-checkbox"><input type="checkbox" checked={tfValid} onChange={(e) => setTfValid(e.target.checked)} /><span>TF2 map → odom → base_link valid</span></label>
          </div>
          <div className="math-readout" style={{ marginTop: 14 }}>
            {reports.map((r) => (
              <div key={r.topic}>
                <span><code>{r.topic}</code> ({r.measuredHz.toFixed(1)} / {r.expectedHz} Hz)</span>
                <b>{r.status} · jitter {r.maxJitterMs.toFixed(1)} ms</b>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h2>Generated Engineering Report</h2>
          <pre className="math-matrix">{markdown}</pre>
          <button type="button" className="button-primary" style={{ marginTop: 12 }} onClick={exportMarkdown}>
            <Download size={14} /> Export Report (.md)
          </button>
        </article>
      </div>
    </section>
  );
}
