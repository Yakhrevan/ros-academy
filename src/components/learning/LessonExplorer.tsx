import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { lessons, paths } from '../../data/curriculum';
import type { Lesson } from '../../types/lesson';
import { searchLessons } from '../../utils/lessonSearch';
import LessonCard from './LessonCard';

type Props = {
  query: string;
  onQueryChange: (query: string) => void;
  completed: readonly string[];
  onOpenLesson: (lesson: Lesson) => void;
};

const levels = [...new Set(lessons.map((lesson) => lesson.level))];

export default function LessonExplorer({ query, onQueryChange, completed, onOpenLesson }: Props) {
  const [pathName, setPathName] = useState('');
  const [level, setLevel] = useState('');
  const [incompleteOnly, setIncompleteOnly] = useState(false);
  const filtered = useMemo(() => searchLessons(lessons, completed, { query, pathName, level, incompleteOnly }),
    [query, completed, pathName, level, incompleteOnly]);
  const filtering = Boolean(query.trim() || pathName || level || incompleteOnly);
  const displayed = filtering ? filtered : filtered.slice(0, 4);

  function clear() { onQueryChange(''); setPathName(''); setLevel(''); setIncompleteOnly(false); }

  return <section className="lesson-explorer" aria-labelledby="lesson-explorer-title">
    <div className="section-heading"><div><span className="eyebrow">LESSON LIBRARY</span>
      <h2 id="lesson-explorer-title">{filtering ? 'Matching lessons' : 'Featured lessons'}</h2></div>
      <span className="lesson-result-count" role="status">{filtered.length} available {filtered.length === 1 ? 'lesson' : 'lessons'}</span></div>
    <div className="lesson-filters">
      <label>Learning path
        <select value={pathName} onChange={(event) => setPathName(event.target.value)}>
          <option value="">All paths</option>
          {paths.map((path) => <option key={path.name} value={path.name}>{path.name}</option>)}
        </select></label>
      <label>Difficulty
        <select value={level} onChange={(event) => setLevel(event.target.value)}>
          <option value="">All levels</option>
          {levels.map((value) => <option key={value} value={value}>{value}</option>)}
        </select></label>
      <label className="lesson-filter-check"><input type="checkbox" checked={incompleteOnly} onChange={(event) => setIncompleteOnly(event.target.checked)}/> Incomplete only</label>
      {filtering && <button className="button-secondary lesson-clear-filters" onClick={clear}><X size={14}/> Clear filters</button>}
    </div>
    {displayed.length ? <div className="lesson-cards">
      {displayed.map((lesson) => <LessonCard key={lesson.id} lesson={lesson} done={completed.includes(lesson.id)} onOpen={onOpenLesson} />)}
    </div> : <div className="panel empty-state" role="status"><Search/><h3>{pathName && !query ? 'No published lessons in this selection' : 'No matching lessons'}</h3>
      <p>Try another topic, level or learning path.</p><button className="button-secondary" onClick={clear}>Show all lessons</button></div>}
    {!filtering && <p className="lesson-explorer-note">Use the search field above or filters to browse all {lessons.length} published lessons.</p>}
  </section>;
}
