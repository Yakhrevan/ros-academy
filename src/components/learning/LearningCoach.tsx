import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, BookOpen, Compass, FlaskConical, Target } from 'lucide-react';
import { coachCases, interviews, localTutor, skills } from '../../data/learningCoach';
import type { CoachCase } from '../../data/learningCoach';
import { labs } from '../../simulators/practicalLabs';
import type { LabId } from '../../simulators/practicalLabs';
import { projects } from '../../data/projects';
import { useLearningCoach } from '../../hooks/useLearningCoach';
import type { Lesson } from '../../types/lesson';
import type { AssessmentAttempt } from '../../utils/assessment';
import { coachOverview, isCorrect } from '../../utils/learningCoach';
import './learningCoach.css';

type Props = {
  attempts: readonly AssessmentAttempt[];
  completed: readonly string[];
  onOpenLesson: (lesson: Lesson) => void;
  onOpenProject: (id: string) => void;
  onOpenLab: (id: LabId) => void;
};

function CasePlayer({ item, onSubmit }: { item: CoachCase; onSubmit: (choice: number, hinted: boolean) => void }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [result, setResult] = useState<'correct' | 'review' | null>(null);
  function score(event: FormEvent) {
    event.preventDefault();
    if (choice === null || result !== null) return;
    setResult(choice === item.answer ? 'correct' : 'review');
    onSubmit(choice, hint !== null);
  }
  return <>
    <span className="eyebrow">{item.kind === 'practical' ? 'Practical trace' : 'Skill check'}</span>
    <h3>{item.title}</h3>
    <p className="coach-fixture">{item.fixture}</p>
    <form onSubmit={score}>
      <fieldset disabled={result !== null}>
        <legend>{item.question}</legend>
        {item.options.map((option, index) => <label className="coach-choice" key={option}>
          <input type="radio" name="case-choice" checked={choice === index} onChange={() => setChoice(index)}/><span>{option}</span>
        </label>)}
      </fieldset>
      <div className="coach-actions">
        {result === null ? <>
          <button type="submit" className="button-primary" disabled={choice === null}>Score case</button>
          <button type="button" className="button-secondary" disabled={hint !== null} onClick={() => setHint(localTutor.hintFor({ caseId: item.id }))}>Show local hint</button>
        </> : <button type="button" className="button-secondary" onClick={() => { setChoice(null); setHint(null); setResult(null); }}>Try case again</button>}
      </div>
      {hint !== null && result === null && <p className="coach-feedback" role="status"><b>Hint:</b> {hint} This attempt will be marked assisted.</p>}
      {result !== null && <p className="coach-feedback" role="status"><b>{result === 'correct' ? (hint ? 'Correct with hint.' : 'Correct without hint.') : 'Needs review.'}</b> {item.feedback}</p>}
    </form>
  </>;
}

export default function LearningCoach({ attempts, completed, onOpenLesson, onOpenProject, onOpenLab }: Props) {
  const { state, error, submit, setGoal } = useLearningCoach();
  const [activeCase, setActiveCase] = useState<string | null>(null);
  const view = coachOverview(state, attempts, completed);
  const selected = coachCases.find((item) => item.id === activeCase && item.skill === view.goal.id) ?? view.tagged[0].item;
  const rec = view.recommendation;
  const project = projects.find((entry) => entry.id === view.goal.projectId);
  const projectTitle = project?.title ?? 'Project workshop';
  const lab = labs.find((entry) => entry.id === view.goal.labId);

  function selectCase(id: string) {
    setActiveCase(id);
    document.getElementById('coach-assessment')?.focus();
  }

  return <section className="learning-coach" aria-labelledby="learning-coach-title">
    <div className="coach-hero">
      <div><span className="eyebrow"><Compass size={15}/> M9 · GUIDED PRACTICE</span>
        <h1 id="learning-coach-title">Learning coach</h1>
        <p>Choose a skill, work through trace-based robotics cases, and get a next step based on your submitted evidence.</p>
      </div>
      <label>Choose your pathway
        <select value={view.goal.id} onChange={(event) => {
          const goal = skills.find((skill) => skill.id === event.target.value);
          if (goal) { setGoal(goal.id); setActiveCase(null); }
        }}>
          {skills.map((skill) => <option value={skill.id} key={skill.id}>{skill.title}</option>)}
        </select>
      </label>
    </div>
    {error && <p className="coach-feedback" role="status">Coach history could not be saved or read here. New work may be lost when you leave this page. Unreadable data is not reset automatically.</p>}

    <div className="coach-metrics" aria-label="Practice analytics">
      <article className="panel"><BookOpen size={18}/><h2>Skill checks</h2><b>{view.knowledge.attempted} / {view.knowledge.total}</b><p>Unique cases attempted · {view.knowledge.independent} latest independent passes</p></article>
      <article className="panel"><FlaskConical size={18}/><h2>Practical traces</h2><b>{view.practical.attempted} / {view.practical.total}</b><p>Unique cases attempted · {view.practical.independent} latest independent passes</p></article>
      <article className="panel"><Target size={18}/><h2>Last 7 days</h2><b>{view.recentAttempts}</b><p>Submitted attempts · {view.recentIndependent} correct without a hint</p></article>
    </div>

    <div className="coach-grid">
      <article className="panel coach-next">
        <h2>Recommended next</h2>
        <p>{rec.reason}</p>
        {rec.kind === 'case' ? <button className="button-primary" onClick={() => selectCase(rec.item.id)}>{rec.item.title} <ArrowRight size={15}/></button>
          : rec.kind === 'lesson' ? <button className="button-primary" onClick={() => onOpenLesson(rec.lesson)}>{rec.lesson.title} <ArrowRight size={15}/></button>
          : project && <button className="button-primary" onClick={() => onOpenProject(project.id)}>Open {projectTitle} <ArrowRight size={15}/></button>}
        <h3>Evidence gaps</h3>
        <p>{view.missed.length + view.weakLessons.length
          ? 'These case or lesson checks need review based on your answers.'
          : 'No missed checks in this pathway. Not yet assessed is not a weak result.'}</p>
        <ul className="coach-list">{view.weakLessons.map(({ lesson, review }) => <li key={lesson.id}>
          <button className="button-secondary" onClick={() => onOpenLesson(review)}>{lesson.title}{lesson.id !== review.id ? ` · Prep: ${review.title}` : ''}</button>
        </li>)}</ul>
        <h3>Revision queue</h3>
        {view.review.length ? <ul className="coach-list">{view.review.map(({ item, last }) => <li key={item.id}>
          <button className="button-secondary" onClick={() => selectCase(item.id)}>{item.title}</button>
          <span>{!isCorrect(last!) ? 'Missed' : last?.hinted ? 'Retry without a hint' : 'Three-day refresh'}</span>
        </li>)}</ul> : <p>No case is due. A missed or assisted answer enters the queue immediately; independent passes return after three days.</p>}
      </article>

      <article className="panel coach-assessment" id="coach-assessment" tabIndex={-1} aria-labelledby="coach-case-title">
        <h2 id="coach-case-title">Case assessment</h2>
        <div className="coach-actions" aria-label="Cases for this pathway">{view.tagged.map(({ item, last }) =>
          <button key={item.id} type="button" className="button-secondary" aria-pressed={selected.id === item.id}
            onClick={() => setActiveCase(item.id)}>
            {item.kind === 'practical' ? 'Practical trace' : 'Skill check'} · {last ? (isCorrect(last) ? last.hinted ? 'Assisted' : 'Independent' : 'Review') : 'Untried'}
          </button>)}</div>
        <CasePlayer key={selected.id} item={selected} onSubmit={(choice, hinted) => submit(selected.id, choice, hinted)}/>
      </article>
    </div>

    <div className="coach-grid">
      <article className="panel">
        <h2>Project pathway</h2>
        <p>{view.goal.deliverable}</p>
        <ol className="coach-list">{view.goalLessons.map((lesson) => <li key={lesson.id}>
          <button className="button-secondary" onClick={() => onOpenLesson(lesson)}>{lesson.title}</button>
          <span>{completed.includes(lesson.id) ? 'Lesson completed' : 'Open for preparation'}</span>
        </li>)}</ol>
        <div className="coach-actions">
          {lab && <button className="button-secondary" onClick={() => onOpenLab(lab.id)}>Practise in {lab.title}</button>}
          {project && <button className="button-primary" onClick={() => onOpenProject(project.id)}>Open {projectTitle} <ArrowRight size={15}/></button>}
        </div>
      </article>
      <article className="panel">
        <h2>Robotics interview practice</h2>
        <p>Say your answer out loud, then compare it to the rubric. Revealing a rubric is not a scored attempt.</p>
        {interviews.map((item) => <details className="coach-interview" key={item.id}>
          <summary>{item.title}</summary>
          <p>{item.prompt}</p>
          <details><summary>Compare with the rubric</summary><ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul></details>
        </details>)}
      </article>
    </div>
    <p className="coach-disclaimer">Only selected answers, hint use, dates, and your pathway stay in this browser. No external AI or account. Simulated and trace-based checks are not hardware validation or certification; scores do not change lesson completion, XP, or lab passes.</p>
  </section>;
}
