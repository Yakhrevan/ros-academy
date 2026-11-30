import { ArrowRight, Bookmark, BookMarked, CheckCircle2, Terminal, Waypoints } from 'lucide-react';
import { lessons, paths } from '../../data/curriculum';
import { readinessFor } from '../../data/prerequisites';
import type { Lesson } from '../../types/lesson';
import { lessonsForPath, progressForPath } from '../../utils/progress';
import { studyRecord } from '../../utils/studyProgress';
import type { StudyState } from '../../utils/studyProgress';

type Props = {
  pathName: string;
  completed: readonly string[];
  onBack: () => void;
  onSelectPath: (name: string) => void;
  onOpenLesson: (lesson: Lesson) => void;
  study?: StudyState;
  onToggleBookmark?: (id: string) => void;
};

export default function CoursePathDetail({ pathName, completed, onBack, onSelectPath, onOpenLesson, study = {}, onToggleBookmark }: Props) {
  const index = paths.findIndex((path) => path.name === pathName);
  const path = paths[index];
  const { done, total, percent, next } = progressForPath(pathName, lessons, completed);
  const pathLessons = lessonsForPath(pathName, lessons);

  return <section className="path-detail-page">
    <button className="back-link" onClick={onBack}>← All learning paths</button>
    <div className="path-detail-hero"><span className="eyebrow">STRUCTURED CURRICULUM · ZERO TO INDUSTRIAL</span>
      <h1>{pathName}</h1><p>{path?.desc}</p>
      <p className="path-detail-progress" aria-label={`${done} of ${total} available lessons completed`}>
        {total ? `${done} of ${total} available lessons completed · ${percent}%` : 'Detailed lessons are in preparation'}
      </p>
    </div>
    <div className="path-detail-current"><span className="step-number">NEXT</span><div>
      <span className="eyebrow">YOUR NEXT LESSON</span>
      <h2>{next?.title || (total ? 'All available lessons completed' : 'Curriculum module in preparation')}</h2>
      <p>{next?.description || (total ? 'You have finished every lesson currently available in this path.' : 'This path structure is ready. Detailed lessons are being added in prerequisite order.')}</p>
    </div>{next && <button className="button-primary" onClick={() => onOpenLesson(next)}>Start lesson <ArrowRight size={16}/></button>}</div>
    {pathName === 'Linux Fundamentals' && <div className="path-terminal-preview"><Terminal size={18}/><div>
      <b>Virtual terminal is built into Linux lessons</b>
      <p>Each lesson provides command-by-command practice and a compact command reminder.</p></div></div>}
    <section className="course-roadmap" aria-labelledby="course-roadmap-title">
      <div className="section-heading"><div><span className="eyebrow">STEP-BY-STEP ROADMAP</span><h2 id="course-roadmap-title">Published lesson sequence</h2></div>
        <span className="lesson-result-count">{total} available {total === 1 ? 'lesson' : 'lessons'}</span></div>
      <p className="course-roadmap-note">Follow this suggested order, or open any lesson freely. Prerequisites are advisory; completion is based on finished lessons, not self-checks.</p>
      {pathLessons.length ? <ol className="course-roadmap-list">{pathLessons.map((lesson, index) => {
        const done = completed.includes(lesson.id);
        const readiness = readinessFor(lesson.id, completed);
        const record = studyRecord(study, lesson.id);
        return <li className={'course-roadmap-step ' + (done ? 'is-complete' : '')} key={lesson.id}>
          <span className="roadmap-step-number">{done ? <CheckCircle2 size={20}/> : String(index + 1).padStart(2, '0')}</span>
          <div className="roadmap-step-copy"><div className="roadmap-step-tags"><span>{done ? 'Completed' : 'Not yet completed'}</span>
            <span>{record.checkpoints.length}/3 personal self-checks</span>
            <span className={readiness.ready ? 'roadmap-ready' : 'roadmap-prep'}><Waypoints size={13}/>{readiness.ready ? 'Preparation ready' : `${readiness.missing.length} suggested prerequisite${readiness.missing.length === 1 ? '' : 's'}`}</span></div>
            <h3>{lesson.title}</h3><p>{lesson.description}</p>
            {readiness.required.length > 0 && <small>Suggested first: {readiness.required.map((item) => item.title).join(' · ')}</small>}
          </div><div className="roadmap-step-actions">
            {onToggleBookmark && <button className="roadmap-bookmark" onClick={() => onToggleBookmark(lesson.id)} aria-label={`${record.bookmarked ? 'Remove bookmark for' : 'Bookmark'} ${lesson.title}`} aria-pressed={record.bookmarked}>
              {record.bookmarked ? <BookMarked size={17}/> : <Bookmark size={17}/>}</button>}
            <button className="button-secondary" onClick={() => onOpenLesson(lesson)}>{done ? 'Revisit' : 'Open lesson'} <ArrowRight size={15}/></button>
          </div>
        </li>;
      })}</ol> : <div className="panel journal-empty">No published lessons in this course yet. The roadmap will populate as lessons are added.</div>}
    </section>
    <div className="path-detail-controls">
      <button className="button-secondary" disabled={index <= 0} onClick={() => index > 0 && onSelectPath(paths[index - 1].name)}>Previous path</button>
      <button className="button-secondary" disabled={index >= paths.length - 1} onClick={() => index >= 0 && index < paths.length - 1 && onSelectPath(paths[index + 1].name)}>Next path <ArrowRight size={15}/></button>
    </div>
  </section>;
}
