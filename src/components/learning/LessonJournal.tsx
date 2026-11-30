import { Bookmark, BookMarked, CheckCircle2, NotebookPen, Waypoints } from 'lucide-react';
import type { Lesson } from '../../types/lesson';
import { readinessFor } from '../../data/prerequisites';
import { checkpointIds, studyRecord } from '../../utils/studyProgress';
import type { CheckpointId, StudyState } from '../../utils/studyProgress';

const checkpointCopy: Record<CheckpointId, { title: string; description: string }> = {
  understand: { title: 'I can explain the main concept', description: 'Describe the idea in your own words without looking at the answer.' },
  practice: { title: 'I tried the example or simulation', description: 'Use the safe browser lab or practise in your own appropriately configured environment.' },
  reflect: { title: 'I know where this applies', description: 'Connect the concept to a real robot, failure mode or engineering decision.' },
};

type Props = {
  lesson: Lesson;
  completed: readonly string[];
  study: StudyState;
  storageError: boolean;
  onNoteChange: (id: string, note: string) => void;
  onToggleBookmark: (id: string) => void;
  onToggleCheckpoint: (id: string, checkpoint: CheckpointId) => void;
  onOpenLesson: (lesson: Lesson) => void;
};

export default function LessonJournal({ lesson, completed, study, storageError, onNoteChange, onToggleBookmark, onToggleCheckpoint, onOpenLesson }: Props) {
  const record = studyRecord(study, lesson.id);
  const readiness = readinessFor(lesson.id, completed);
  return <section className="lesson-journal" aria-labelledby="lesson-journal-heading">
    <div className="journal-header">
      <div><span className="eyebrow">PERSONAL LEARNING WORKSPACE</span><h2 id="lesson-journal-heading">Study notes & checkpoints</h2>
        <p>Private to this browser. Your self-checks are reflections, not graded assessments or verified lab evidence.</p></div>
      <button className={'journal-bookmark ' + (record.bookmarked ? 'is-saved' : '')} aria-pressed={record.bookmarked}
        onClick={() => onToggleBookmark(lesson.id)}>
        {record.bookmarked ? <BookMarked size={17}/> : <Bookmark size={17}/>}
        {record.bookmarked ? 'Bookmarked' : 'Bookmark lesson'}
      </button>
    </div>
    <div className="journal-grid">
      <div className="journal-stack">
        <article className="panel journal-card">
          <div className="journal-card-heading"><Waypoints size={20}/><div><h3>Recommended preparation</h3><p>These are suggestions, not locked requirements.</p></div></div>
          {readiness.required.length ? <ul className="prerequisite-list">
            {readiness.required.map((item) => <li key={item.id}>
              <span className={completed.includes(item.id) ? 'prerequisite-done' : 'prerequisite-pending'}>
                {completed.includes(item.id) ? <CheckCircle2 size={16}/> : <span className="prerequisite-dot"/>}
                {completed.includes(item.id) ? 'Completed' : 'Suggested first'}
              </span>
              <button onClick={() => onOpenLesson(item)}>{item.title}</button>
            </li>)}
          </ul> : <p className="journal-empty">No recommended prerequisites. You can start here.</p>}
          {readiness.missing.length > 0 && <p className="journal-advisory">You can continue this lesson now, or revisit {readiness.missing.length} suggested {readiness.missing.length === 1 ? 'topic' : 'topics'} first.</p>}
        </article>
        <article className="panel journal-card">
          <div className="journal-card-heading"><CheckCircle2 size={20}/><div><h3>Personal checkpoints</h3><p>{record.checkpoints.length} of 3 self-checked · does not award XP or mark the lesson complete</p></div></div>
          <div className="journal-checkpoints">
            {checkpointIds.map((id) => <label key={id} className={record.checkpoints.includes(id) ? 'journal-checkpoint checked' : 'journal-checkpoint'}>
              <input type="checkbox" checked={record.checkpoints.includes(id)} onChange={() => onToggleCheckpoint(lesson.id, id)}/>
              <span><b>{checkpointCopy[id].title}</b><small>{checkpointCopy[id].description}</small></span>
            </label>)}
          </div>
        </article>
      </div>
      <article className="panel journal-card journal-notes">
        <div className="journal-card-heading"><NotebookPen size={20}/><div><h3>My lesson notes</h3><p>Capture questions, command reminders and things to revisit.</p></div></div>
        <label htmlFor={'journal-notes-' + lesson.id}>Notes for {lesson.title}</label>
        <textarea id={'journal-notes-' + lesson.id} rows={11} maxLength={3000} value={record.note}
          onChange={(event) => onNoteChange(lesson.id, event.target.value)}
          placeholder="What did you learn? What would you try next?" />
        <div className="journal-save-status" role="status">
          <span>{record.note.length} / 3000 characters</span>
          <span>{storageError ? 'Storage unavailable — changes only in this session' : 'Saved automatically in this browser'}</span>
        </div>
        <p className="journal-privacy">No account sync or cloud backup. Clearing browser storage removes these notes, bookmarks and self-checks.</p>
      </article>
    </div>
  </section>;
}
