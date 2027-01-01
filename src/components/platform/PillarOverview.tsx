import { ArrowLeft, ArrowRight, Cpu, Layers, ShieldAlert } from 'lucide-react';
import { getPillarById } from '../../platform/registry';
import type { PillarId } from '../../platform/contracts';

interface PillarOverviewProps {
  pillarId: PillarId;
  onNavigateHash: (hash: string) => void;
}

const TIER_LABELS: Record<string, string> = {
  'browser-sim': 'Browser Simulation',
  'native-ros2': 'Native ROS 2 (Humble / Jazzy)',
  'gpu-sim': 'GPU Simulation (Optional)',
  'physical-hardware': 'Physical Hardware Bridge',
};

export default function PillarOverview({ pillarId, onNavigateHash }: PillarOverviewProps) {
  const pillar = getPillarById(pillarId);
  if (!pillar) return null;

  return (
    <section className="pillar-overview">
      <button className="back-link" onClick={() => onNavigateHash('#/dashboard')}>
        <ArrowLeft size={14} /> Back to workstation
      </button>

      <div className="page-heading">
        <span className="eyebrow">
          PLATFORM PILLAR · {pillar.milestone} · {pillar.status.toUpperCase()}
        </span>
        <h1>{pillar.title}</h1>
        <p>{pillar.summary}</p>
      </div>

      <div className="pillar-meta-grid">
        <article className="panel">
          <div className="panel-heading">
            <span className="step-number">01</span>
            <div>
              <h2>Execution Tier & Scope</h2>
              <p>{TIER_LABELS[pillar.defaultTier] ?? pillar.defaultTier}</p>
            </div>
          </div>
          <p className="pillar-tier-note">
            <Cpu size={14} /> Browser simulations are deterministic educational models and never substitute for native ROS 2 execution or physical safety interlocks.
          </p>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <span className="step-number purple">02</span>
            <div>
              <h2>Module Capabilities</h2>
              <p>Schema v{pillar.schemaVersion} · Category: {pillar.category}</p>
            </div>
          </div>
          <ul className="pillar-cap-list">
            {pillar.capabilities.map((cap) => (
              <li key={cap}>
                <Layers size={13} /> <span>{cap}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <div className="panel pillar-status-panel">
        <div className="pillar-status-copy">
          <ShieldAlert size={18} />
          <div>
            <strong>Roadmap Status: {pillar.milestone}</strong>
            <p>
              This pillar is registered in the ROS Academy 2.0 architecture. Explore existing related labs or return to the workstation to track milestone progress.
            </p>
          </div>
        </div>
        <div className="pillar-status-actions">
          <button className="button-primary" onClick={() => onNavigateHash('#/labs')}>
            Open Simulation Studio <ArrowRight size={14} />
          </button>
          <button className="button-secondary" onClick={() => onNavigateHash('#/workspace')}>
            Open Virtual ROS 2 Workspace
          </button>
        </div>
      </div>
    </section>
  );
}
