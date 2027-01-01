import { ProjectEvidenceBench } from './ProjectEvidenceBench';
import { hasEvidence } from '../../data/projectEvidence';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Cpu, ShieldCheck } from 'lucide-react';
import { projects } from '../../data/projects';

const STORAGE_KEY = 'ros-academy:project-step-checks';

function readChecks(): Record<string, string[]> {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    const validated: Record<string, string[]> = {};
    for (const project of projects) {
      const value = (saved as Record<string, unknown>)[project.id];
      const ids = new Set(project.steps.map((step) => step.id));
      validated[project.id] = Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && ids.has(id)))] : [];
    }
    return validated;
  } catch {
    return {};
  }
}

type Props = { onOpenLesson: (id: string) => void; selectedId?: string | null; onSelectProject?: (id: string | null) => void };

export default function ProjectsPage({ onOpenLesson, selectedId, onSelectProject }: Props) {
  const [internalActiveId, setInternalActiveId] = useState<string | null>(null);
  const activeId = selectedId === undefined ? internalActiveId : selectedId;
  const [checks, setChecks] = useState<Record<string, string[]>>(readChecks);
  const activeProject = projects.find((project) => project.id === activeId);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checks)); }
    catch { /* Manual checklists remain usable without storage. */ }
  }, [checks]);

  function selectProject(id: string | null) {
    setInternalActiveId(id);
    onSelectProject?.(id);
  }

  function toggleCheck(projectId: string, stepId: string) {
    setChecks((previous) => {
      const oldSteps = previous[projectId] ?? [];
      const updated = oldSteps.includes(stepId) ? oldSteps.filter((id) => id !== stepId) : [...oldSteps, stepId];
      return { ...previous, [projectId]: updated };
    });
  }

  if (activeProject) {
    const checked = checks[activeProject.id] ?? [];
    return <section className="project-detail-page">
      <button className="back-link" onClick={() => selectProject(null)}><ArrowLeft size={15} /> All projects</button>
      <div className="project-detail-hero"><span className="eyebrow">PROJECT ROADMAP · {activeProject.level}</span>
        <h1>{activeProject.icon} {activeProject.title}</h1><p>{activeProject.desc}</p>
        <div className="project-lesson-count">{checked.length} of {activeProject.steps.length} steps self-checked</div>
      </div>
      <div className="panel project-prerequisites"><h2>Before you begin</h2><p>Review these foundation lessons if you need a refresher:</p>
        <div className="project-links">{activeProject.prerequisites.map((lessonId) =>
          <button className="button-secondary" key={lessonId} onClick={() => onOpenLesson(lessonId)}>
            {lessonId.replace(/-/g, ' ')} <ArrowRight size={14}/></button>)}</div>
      </div>
      {hasEvidence(activeProject.id) && <ProjectEvidenceBench key={activeProject.id} id={activeProject.id} />}
      <div className="project-step-list">{activeProject.steps.map((step, index) => <article className="panel project-step" key={step.id}>
        <div className="panel-heading"><span className="step-number">{String(index + 1).padStart(2, '0')}</span>
          <div><h2>{step.title}</h2><p>{step.goal}</p></div></div>
        <p className="project-command-label">Inspect in your configured ROS 2 environment</p>
        <pre className="code-block"><code>{step.inspectCommands.join('\n')}</code></pre>
        <p className="project-evidence"><ClipboardCheck size={16}/> <span><b>Evidence to collect: </b>{step.expectedEvidence}</span></p>
        <label className="project-check"><input type="checkbox" checked={checked.includes(step.id)}
          onChange={() => toggleCheck(activeProject.id, step.id)}/>
          <span>I have manually checked this step in my own environment</span></label>
      </article>)}</div>
      <div className="info-banner"><ShieldCheck size={18}/><div><b>Manual checklist — not a live execution result</b>
        <p>ROS commands above are examples for a properly configured local simulation or controlled bench. Checking a box records your own progress, not independently verified hardware safety or certification.</p></div></div>
      <div className="panel project-deliverable"><Check size={18}/><div><h2>Project deliverable</h2><p>{activeProject.deliverable}</p></div></div>
    </section>;
  }

  return <section><div className="page-heading"><span className="eyebrow">BUILD TO LEARN</span>
    <h1>Robot <span className="gradient-text">Workshop</span></h1>
    <p>Ten M7 project benches plus the original drone telemetry track. Open a roadmap to compare nominal and fault evidence before you build.</p></div>
    <div className="project-grid">{projects.map((project) => <article className="panel project-card" key={project.id}>
      <div className="project-art" aria-hidden="true">{project.icon}</div><span className="eyebrow">{project.level}</span>
      <h3>{project.title}</h3><p>{project.desc}</p>
      <ul>{project.steps.map((step) => <li key={step.id}><Check size={14}/>{step.title}</li>)}</ul>
      <button className="button-secondary" onClick={() => selectProject(project.id)}>View project roadmap <ArrowRight size={15}/></button>
    </article>)}</div>
    <div className="info-banner"><Cpu size={18}/><div><b>Hardware safety</b><p>Real robot exercises must include safe test areas, emergency-stop procedures, command timeouts and verified hardware limits. Simulations cannot certify safety.</p></div></div>
  </section>;
}
