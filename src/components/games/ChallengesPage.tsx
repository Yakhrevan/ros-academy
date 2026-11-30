import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb, RotateCcw } from 'lucide-react';
import { challenges, gradeChallenge } from '../../data/challenges';

const STORAGE_KEY = 'ros-academy:completed-challenges';

function loadCompleted(): string[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    const known = new Set(challenges.map((challenge) => challenge.id));
    return Array.isArray(saved) ? [...new Set(saved.filter((id): id is string => typeof id === 'string' && known.has(id)))] : [];
  } catch {
    return [];
  }
}

type Props = {
  onCorrect: (id: string) => void;
  onAttempt?: (id: string, choice: number | null, correct: boolean) => void;
  onOpenLesson: (id: string) => void;
  selectedId?: string | null;
  onSelectChallenge?: (id: string | null) => void;
};

export default function ChallengesPage({ onCorrect, onAttempt, onOpenLesson, selectedId, onSelectChallenge }: Props) {
  const [completed, setCompleted] = useState<string[]>(loadCompleted);
  const [internalActiveId, setInternalActiveId] = useState<string | null>(null);
  const activeId = selectedId === undefined ? internalActiveId : selectedId;
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [command, setCommand] = useState('');
  const [submitted, setSubmitted] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const activeChallenge = challenges.find((item) => item.id === activeId);

  useEffect(() => {
    if (selectedId === undefined) return;
    // Browser Back/Forward can switch challenge IDs without remounting this page.
    setSelectedOption(null);
    setCommand('');
    setSubmitted(null);
    setShowHint(false);
  }, [selectedId]);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed)); }
    catch { /* The challenges remain usable when local storage is unavailable. */ }
  }, [completed]);

  function selectChallenge(id: string | null) {
    setInternalActiveId(id);
    onSelectChallenge?.(id);
  }

  function openChallenge(id: string) {
    selectChallenge(id);
    setSelectedOption(null);
    setCommand('');
    setSubmitted(null);
    setShowHint(false);
  }

  function submitChallenge() {
    if (!activeChallenge || submitted === true || (activeChallenge.kind === 'choice' ? selectedOption === null : !command.trim())) return;
    const result = gradeChallenge(activeChallenge, activeChallenge.kind === 'command' ? command : selectedOption ?? -1);
    onAttempt?.(activeChallenge.id, activeChallenge.kind === 'choice' ? selectedOption : null, result);
    setSubmitted(result);
    if (result && !completed.includes(activeChallenge.id)) {
      setCompleted((previous) => [...previous, activeChallenge.id]);
      onCorrect(activeChallenge.id);
    }
  }

  if (activeChallenge) {
    return <section className="challenge-detail-page">
      <button className="back-link" onClick={() => selectChallenge(null)}><ArrowLeft size={15} /> All challenges</button>
      <div className="page-heading"><span className="eyebrow">PRACTICE · {activeChallenge.level}</span><h1>{activeChallenge.title}</h1>
        <p>This is an interactive assessment using training examples, not a live ROS runtime.</p></div>
      <article className="panel challenge-question-panel">
        <div className="panel-heading"><span className="step-number">01</span><div><h2>Engineering scenario</h2><p>Choose or type the best answer.</p></div></div>
        <h3>{activeChallenge.prompt}</h3>
        {activeChallenge.kind === 'choice' ? <div className="answer-list" role="group" aria-label="Answer options">
          {activeChallenge.options?.map((option, index) => <button type="button" key={option}
            aria-pressed={selectedOption === index} disabled={submitted === true}
            className={'answer-option' + (selectedOption === index ? ' challenge-selected' : '')}
            onClick={() => { setSelectedOption(index); setSubmitted(null); }}>
            <span>{String.fromCharCode(65 + index)}</span>{option}
          </button>)}
        </div> : <div className="challenge-command-entry">
          <label htmlFor="challenge-command">ROS 2 terminal command</label>
          <input id="challenge-command" value={command} spellCheck={false} autoComplete="off"
            disabled={submitted === true} onChange={(event) => { setCommand(event.target.value); setSubmitted(null); }}
            placeholder="ros2 ..." />
          <small>Your answer is checked as text. Nothing runs on your computer.</small>
        </div>}
        <div className="challenge-actions">
          <button className="button-secondary" onClick={() => setShowHint((value) => !value)} aria-expanded={showHint}><Lightbulb size={15} /> {showHint ? 'Hide hint' : 'Show hint'}</button>
          <button className="button-primary" onClick={submitChallenge} disabled={submitted === true || (activeChallenge.kind === 'choice' ? selectedOption === null : !command.trim())}>
            Check answer <ArrowRight size={15} />
          </button>
        </div>
        {showHint && <p className="challenge-hint"><Lightbulb size={15} /> {activeChallenge.hint}</p>}
        {submitted !== null && <div role="status" aria-live="polite" className={'explanation-box ' + (submitted ? 'good' : 'try-again')}>
          <b>{submitted ? 'Correct — challenge passed!' : 'Not yet — review the hint and try again.'}</b>
          <p>{submitted ? activeChallenge.explanation : 'Your answer has not been counted as completed. You can change it and retry.'}</p>
          {submitted && <div className="challenge-result-actions">
            <button className="button-secondary" onClick={() => onOpenLesson(activeChallenge.relatedLessonId)}>Study related lesson <ArrowRight size={14} /></button>
            <button className="button-secondary" onClick={() => selectChallenge(null)}>Choose another challenge</button>
          </div>}
        </div>}
      </article>
      <div className="challenge-safe-note"><RotateCcw size={15} /> Practice is repeatable. XP is awarded only on the first successful attempt per challenge.</div>
    </section>;
  }

  return <section>
    <div className="page-heading"><span className="eyebrow">PRACTICE ZONE</span><h1>Games & <span className="gradient-text">Challenges</span></h1>
      <p>Solve actual ROS 2 scenarios, check your reasoning and earn XP for your first correct attempt.</p></div>
    <div className="challenge-overview">{completed.length} of {challenges.length} challenges passed on this browser</div>
    <div className="game-grid">{challenges.map((challenge) => <article className="panel game-card" key={challenge.id}>
      <div className="game-top"><span aria-hidden="true">{challenge.icon}</span><span className="tag">{challenge.level}</span></div>
      <h3>{challenge.title}</h3><p>{challenge.prompt}</p>
      {completed.includes(challenge.id) && <p className="challenge-passed"><Check size={14} /> Passed</p>}
      <button className="button-secondary" onClick={() => openChallenge(challenge.id)}>{completed.includes(challenge.id) ? 'Practice again' : 'Start challenge'} <ArrowRight size={15}/></button>
    </article>)}</div>
  </section>;
}
