import { ArrowRight, Bookmark, BookOpen, CheckCircle2, NotebookPen, Waypoints } from 'lucide-react';
import { lessons, paths } from '../../data/curriculum';
import { nextRecommended, readinessFor } from '../../data/prerequisites';
import { progressForPath } from '../../utils/progress';
import { studyRecord, studySummary } from '../../utils/studyProgress';
import type { StudyState } from '../../utils/studyProgress';
import type { Lesson } from '../../types/lesson';

type Props = {
  completed: readonly string[];
  study: StudyState;
  onOpenLesson: (lesson: Lesson) => void;
  onOpenPath: (path: string) => void;
  onOpenDashboard?: () => void;
  compact?: boolean;
};

export default function StudyDashboard({ completed, study, onOpenLesson, onOpenPath, onOpenDashboard, compact = false }: Props) {
  const summary = studySummary(lessons, completed, study);
  const recommended = nextRecommended(lessons, completed);
  const bookmarked = lessons.filter((lesson) => studyRecord(study, lesson.id).bookmarked);
  const withNotes = lessons.filter((lesson) => studyRecord(study, lesson.id).note.trim());
  const metrics = [
    { icon: BookOpen, label: 'Published lessons completed', value: `${summary.completed} / ${summary.lessons}` },
    { icon: CheckCircle2, label: 'Personal self-checks', value: `${summary.checkpoints} / ${summary.totalCheckpoints}` },
    { icon: Bookmark, label: 'Bookmarked lessons', value: `${summary.bookmarks}` },
    { icon: NotebookPen, label: 'Lessons with notes', value: `${summary.notes}` },
  ];

  return <section className={'study-dashboard ' + (compact ? 'compact' : '')} aria-labelledby={compact ? 'study-quick-heading' : 'study-dashboard-heading'}>
    <div className="study-heading">
      <div><span className="eyebrow">YOUR PERSONAL STUDY SPACE</span>
        {compact ? <h2 id="study-quick-heading">Your learning toolkit</h2> : <h1 id="study-dashboard-heading">My learning dashboard</h1>}
        <p>Track the published curriculum, self-checkpoints, bookmarks and browser-local notes in one place.</p></div>
      {compact && onOpenDashboard && <button className="button-secondary" onClick={onOpenDashboard}>Open study dashboard <ArrowRight size={15}/></button>}
    </div>
    <div className="study-metrics">{metrics.map(({ icon: Icon, label, value }) => <div className="study-metric" key={label}>
      <Icon size={19}/><b>{value}</b><small>{label}</small></div>)}</div>
    {!compact && <>
      <div className="study-two-column">
        <article className="panel study-next"><span className="eyebrow">RECOMMENDED NEXT</span>
          <h3>{recommended?.title ?? 'All published lessons completed'}</h3>
          <p>{recommended?.description ?? 'You have completed every lesson currently available. Browse courses to revisit topics.'}</p>
          {recommended && <><span className="study-readiness"><Waypoints size={15}/>{readinessFor(recommended.id, completed).ready ? 'Suggested preparation complete' : 'Preparation suggestions available'}</span>
            <button className="button-primary" onClick={() => onOpenLesson(recommended)}>Open recommended lesson <ArrowRight size={15}/></button></>}
        </article>
        <article className="panel study-path-summary"><span className="eyebrow">ALL LEARNING PATHS</span>
          <h3>Course roadmap</h3><div className="study-path-list">{paths.map((path) => {
            const count = progressForPath(path.name, lessons, completed);
            return <button key={path.name} onClick={() => onOpenPath(path.name)}>
              <span>{path.icon}</span><span><b>{path.name}</b><small>{count.total ? `${count.done} of ${count.total} published lessons` : 'Lessons in preparation'}</small></span>
              <span className="study-path-percent">{count.percent}%</span><ArrowRight size={15}/>
            </button>;
          })}</div>
        </article>
      </div>
      <div className="study-two-column study-collections">
        <article className="panel"><div className="journal-card-heading"><Bookmark size={20}/><div><h3>Bookmarked lessons</h3><p>Return quickly to topics you saved.</p></div></div>
          {bookmarked.length ? <ul>{bookmarked.map((lesson) => <li key={lesson.id}><button onClick={() => onOpenLesson(lesson)}>{lesson.icon} {lesson.title}<ArrowRight size={15}/></button></li>)}</ul>
            : <p className="journal-empty">No bookmarks yet. Open a lesson and select “Bookmark lesson”.</p>}</article>
        <article className="panel"><div className="journal-card-heading"><NotebookPen size={20}/><div><h3>My notes</h3><p>Review ideas you recorded while learning.</p></div></div>
          {withNotes.length ? <ul>{withNotes.map((lesson) => <li key={lesson.id}><button onClick={() => onOpenLesson(lesson)}>
            <span><b>{lesson.title}</b><small>{studyRecord(study, lesson.id).note.slice(0, 100)}</small></span><ArrowRight size={15}/>
          </button></li>)}</ul> : <p className="journal-empty">No notes yet. Lesson workspaces automatically save your writing in this browser.</p>}</article>
      </div>
      <p className="study-disclaimer">Personal self-checks are not graded quiz results. Course completion and XP are tracked separately. Browser data is not synced across devices.</p>
    </>}
  </section>;
}
