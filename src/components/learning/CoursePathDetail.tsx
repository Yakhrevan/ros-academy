import { ArrowRight, Terminal } from 'lucide-react';
import { lessons, paths } from '../../data/curriculum';
import type { Lesson } from '../../types/lesson';
import { progressForPath } from '../../utils/progress';

type Props = {
  pathName: string;
  completed: readonly string[];
  onBack: () => void;
  onSelectPath: (name: string) => void;
  onOpenLesson: (lesson: Lesson) => void;
};

export default function CoursePathDetail({ pathName, completed, onBack, onSelectPath, onOpenLesson }: Props) {
  const index = paths.findIndex((path) => path.name === pathName);
  const path = paths[index];
  const { done, total, percent, next } = progressForPath(pathName, lessons, completed);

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
    <div className="path-detail-controls">
      <button className="button-secondary" disabled={index <= 0} onClick={() => index > 0 && onSelectPath(paths[index - 1].name)}>Previous path</button>
      <button className="button-secondary" disabled={index >= paths.length - 1} onClick={() => index >= 0 && index < paths.length - 1 && onSelectPath(paths[index + 1].name)}>Next path <ArrowRight size={15}/></button>
    </div>
  </section>;
}
