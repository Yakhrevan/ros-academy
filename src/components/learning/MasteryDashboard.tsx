import { useState } from 'react';
import { ArrowRight, ClipboardCheck, RotateCcw, Target, TrendingUp } from 'lucide-react';
import { lessons } from '../../data/curriculum';
import { challenges } from '../../data/challenges';
import { assessmentOverview, revisionCandidates } from '../../utils/assessment';
import type { AssessmentAttempt, EvidenceStatus } from '../../utils/assessment';
import type { Lesson } from '../../types/lesson';

type Props = {
  attempts: readonly AssessmentAttempt[];
  completed: readonly string[];
  storageError: boolean;
  onOpenLesson: (lesson: Lesson) => void;
  onOpenChallenge: (id: string) => void;
  onOpenDashboard?: () => void;
  compact?: boolean;
};

const statusText: Record<EvidenceStatus, string> = {
  unassessed: 'Not assessed',
  'needs-review': 'Needs review',
  building: 'Building evidence',
  'on-track': 'On track',
};

export default function MasteryDashboard({ attempts, completed, storageError, onOpenLesson, onOpenChallenge, onOpenDashboard, compact = false }: Props) {
  const [phase, setPhase] = useState('all');
  const [status, setStatus] = useState('all');
  const summary = assessmentOverview(attempts);
  const recommendations = revisionCandidates(attempts, completed);
  const filtered = summary.evidence.filter((entry) => {
    const lesson = lessons.find((item) => item.id === entry.lessonId);
    return lesson && (phase === 'all' || lesson.phase === phase) && (status === 'all' || entry.status === status);
  });
  const recent = [...attempts].slice(-12).reverse();
  const stats = [
    { label: 'Topics assessed', value: `${summary.assessed} / ${lessons.length}`, icon: ClipboardCheck },
    { label: 'On track', value: String(summary.onTrack), icon: TrendingUp },
    { label: 'Need revision', value: String(summary.needsReview), icon: RotateCcw },
    { label: 'Lesson answer accuracy', value: summary.lessonAccuracy === null ? '—' : `${summary.lessonAccuracy}%`, icon: Target },
  ];

  return <section className={'mastery-dashboard' + (compact ? ' compact' : '')} aria-labelledby={compact ? 'mastery-quick-heading' : 'mastery-heading'}>
    <div className="mastery-heading">
      <div><span className="eyebrow">M3 · MASTERY & ASSESSMENT</span>
        {compact ? <h2 id="mastery-quick-heading">Your assessment snapshot</h2> : <h1 id="mastery-heading">Mastery & assessment</h1>}
        <p>Evidence from submitted lesson knowledge checks, Linux command checks and scored challenges. Manual study checkpoints do not count.</p></div>
      {compact && onOpenDashboard && <button className="button-secondary" onClick={onOpenDashboard}>Open mastery dashboard <ArrowRight size={15}/></button>}
    </div>
    <div className="mastery-stats">{stats.map(({ label, value, icon: Icon }) => <div className="mastery-stat" key={label}>
      <Icon size={18}/><b>{value}</b><small>{label}</small></div>)}</div>
    {compact ? <p className="mastery-footnote">A correct answer is practice evidence, not a certified skill. Assessment history stays in this browser.</p> : <>
      {storageError && <p className="mastery-storage-warning" role="status">Browser storage is unavailable. New attempts are kept for this session only.</p>}
      <div className="mastery-columns">
        <article className="panel mastery-revisions"><div className="mastery-section-heading"><RotateCcw size={19}/><div><h2>What to practise next</h2><p>Wrong or partial checks first, then unassessed lessons.</p></div></div>
          {recommendations.length ? <ul>{recommendations.map((entry) => {
            const lesson = lessons.find((item) => item.id === entry.lessonId)!;
            return <li key={lesson.id}><span><b>{lesson.title}</b><small>{entry.status === 'needs-review' ? 'Revisit a missed check' : entry.status === 'building' ? 'Continue building evidence' : 'Try your first knowledge check'}</small></span>
              <button className="button-secondary" onClick={() => onOpenLesson(lesson)}>Practise <ArrowRight size={14}/></button></li>;
          })}</ul> : <p className="mastery-empty">No pending recommendations. Revisit a lesson whenever you want to practise.</p>}
        </article>
        <article className="panel mastery-method"><div className="mastery-section-heading"><Target size={19}/><div><h2>How evidence works</h2><p>Transparent, practice-based indicators.</p></div></div>
          <ul>
            <li><span className="mastery-tag needs-review">Needs review</span><p>At least one command check's latest attempt, or the latest lesson quiz, was incorrect.</p></li>
            <li><span className="mastery-tag building">Building evidence</span><p>One correct lesson quiz or some correct Linux command checks.</p></li>
            <li><span className="mastery-tag on-track">On track</span><p>Two consecutive correct submissions on a standard quiz, or correct latest attempts for every Linux command check.</p></li>
          </ul>
          <p className="mastery-footnote">These reflect repeated practice, not verified mastery or a certificate. Repeating the same question can improve the indicator.</p>
        </article>
      </div>

      <article className="panel mastery-topics"><div className="mastery-section-heading"><ClipboardCheck size={19}/><div><h2>Topic evidence</h2><p>Check completion and assessment evidence are independent.</p></div></div>
        <div className="mastery-filters"><label htmlFor="mastery-path">Learning path</label><select id="mastery-path" value={phase} onChange={(event) => setPhase(event.target.value)}>
          <option value="all">All learning paths</option>{[...new Set(lessons.map((item) => item.phase))].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <label htmlFor="mastery-status">Evidence</label><select id="mastery-status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>{(Object.keys(statusText) as EvidenceStatus[]).map((value) => <option key={value} value={value}>{statusText[value]}</option>)}</select></div>
        <p className="mastery-filter-count" role="status">Showing {filtered.length} of {lessons.length} published topics</p>
        <ul className="mastery-topic-list">{filtered.map((entry) => {
          const lesson = lessons.find((item) => item.id === entry.lessonId)!;
          return <li key={entry.lessonId}><span className="mastery-topic-name"><b>{lesson.icon} {lesson.title}</b><small>{lesson.phase} · {entry.attempts} submitted {entry.attempts === 1 ? 'answer' : 'answers'} · {entry.correct} correct{entry.attempts ? ` · ${entry.checksPassed}/${entry.checksTotal} checks currently correct` : ''}{completed.includes(lesson.id) ? ' · Lesson marked complete' : ''}</small></span>
            <span className={'mastery-tag ' + entry.status}>{statusText[entry.status]}</span>
            <button className="button-secondary" onClick={() => onOpenLesson(lesson)}>Open <ArrowRight size={14}/></button></li>;
        })}</ul>
        {!filtered.length && <p className="mastery-empty">No topics match those filters.</p>}
      </article>

      <article className="panel mastery-history"><div className="mastery-section-heading"><TrendingUp size={19}/><div><h2>Recent submitted attempts</h2><p>{summary.lessonAttempts} lesson checks · {summary.challengeAttempts} challenge submissions · {summary.challengeAccuracy === null ? 'no challenge results' : `${summary.challengeAccuracy}% challenge accuracy`}</p></div></div>
        {recent.length ? <ol>{recent.map((attempt) => {
          const lesson = lessons.find((item) => item.id === attempt.targetId);
          const challenge = challenges.find((item) => item.id === attempt.targetId);
          return <li key={attempt.id}><span className={'mastery-history-result ' + (attempt.correct ? 'correct' : 'incorrect')}>{attempt.correct ? 'Correct' : 'Review'}</span>
            <span><b>{attempt.kind === 'lesson' ? lesson?.title : challenge?.title}</b><small>{attempt.kind === 'lesson' ? (attempt.checkId === 'quiz' ? 'Lesson quiz' : `Linux check · ${attempt.checkId}`) : 'Practice challenge'} · {new Date(attempt.at).toLocaleString()}</small></span>
            <button onClick={() => { if (attempt.kind === 'lesson' && lesson) onOpenLesson(lesson); else if (challenge) onOpenChallenge(challenge.id); }}>Revisit <ArrowRight size={14}/></button></li>;
        })}</ol> : <p className="mastery-empty">No submitted attempts yet. Open a lesson, choose an answer and press “Check answer” to start your history.</p>}
        <p className="mastery-footnote">Latest 12 shown · Up to 400 attempts are kept locally. Answers typed into command challenges are never stored. Existing XP and lesson completion remain separate; clearing browser data removes this history.</p>
      </article>
    </>}
  </section>;
}
