import { useState } from 'react';
import { BookMarked, Code2, ExternalLink, FlaskConical, Sigma, Wrench } from 'lucide-react';
import type { Lesson } from '../../types/lesson';
import './lessonRich.css';

interface LessonRichSectionsProps {
  lesson: Lesson;
}

export default function LessonRichSections({ lesson }: LessonRichSectionsProps) {
  const hasCode = Boolean(lesson.pythonExample || lesson.cppExample);
  const [lang, setLang] = useState<'python' | 'cpp'>(lesson.pythonExample ? 'python' : 'cpp');

  const hasAnyRichSection = Boolean(
    lesson.derivations?.length ||
      hasCode ||
      lesson.experiment ||
      lesson.troubleshooting?.length ||
      lesson.references?.length,
  );

  if (!hasAnyRichSection) return null;

  return (
    <>
      {lesson.derivations && lesson.derivations.length > 0 && (
        <article className="panel rich-panel">
          <div className="panel-heading">
            <span className="step-number">∑</span>
            <div>
              <h2>Mathematical derivations</h2>
              <p>Equations, dimensions, and physical interpretation.</p>
            </div>
          </div>
          <div className="rich-derivations">
            {lesson.derivations.map((d) => (
              <div className="rich-derivation-card" key={d.title}>
                <div className="rich-derivation-title">
                  <Sigma size={14} /> <strong>{d.title}</strong>
                </div>
                <pre className="rich-equation">{d.equation}</pre>
                <p className="body-copy">{d.explanation}</p>
              </div>
            ))}
          </div>
        </article>
      )}

      {hasCode && (
        <article className="panel rich-panel">
          <div className="panel-heading">
            <span className="step-number">
              <Code2 size={15} />
            </span>
            <div>
              <h2>Python &amp; C++ implementation</h2>
              <p>Production patterns for rclpy and rclcpp.</p>
            </div>
          </div>
          <div className="rich-code-tabs" role="tablist" aria-label="Implementation language">
            {lesson.pythonExample && (
              <button
                type="button"
                role="tab"
                aria-selected={lang === 'python'}
                className={lang === 'python' ? 'button-primary' : 'button-secondary'}
                onClick={() => setLang('python')}
              >
                Python (rclpy)
              </button>
            )}
            {lesson.cppExample && (
              <button
                type="button"
                role="tab"
                aria-selected={lang === 'cpp'}
                className={lang === 'cpp' ? 'button-primary' : 'button-secondary'}
                onClick={() => setLang('cpp')}
              >
                C++ (rclcpp)
              </button>
            )}
          </div>
          <pre className="code-block">
            <code>{lang === 'python' ? lesson.pythonExample ?? lesson.cppExample : lesson.cppExample ?? lesson.pythonExample}</code>
          </pre>
        </article>
      )}

      {lesson.experiment && (
        <article className="panel rich-panel">
          <div className="panel-heading">
            <span className="step-number">
              <FlaskConical size={15} />
            </span>
            <div>
              <h2>Practical experiment</h2>
              <p>{lesson.experiment.title}</p>
            </div>
          </div>
          <div className="rich-experiment">
            <div>
              <span className="output-label">SETUP</span>
              <p className="body-copy">{lesson.experiment.setup}</p>
            </div>
            <div>
              <span className="output-label">EXPECTED RESULT</span>
              <p className="body-copy">{lesson.experiment.expectedResult}</p>
            </div>
            <div>
              <span className="output-label">MEASUREMENT &amp; SCOPE</span>
              <p className="body-copy">{lesson.experiment.measuredNote}</p>
            </div>
          </div>
        </article>
      )}

      {lesson.troubleshooting && lesson.troubleshooting.length > 0 && (
        <article className="panel rich-panel">
          <div className="panel-heading">
            <span className="step-number">
              <Wrench size={15} />
            </span>
            <div>
              <h2>Common failures &amp; troubleshooting</h2>
              <p>Diagnostic symptoms, root causes, and verified fixes.</p>
            </div>
          </div>
          <div className="rich-trouble-list">
            {lesson.troubleshooting.map((item) => (
              <div className="rich-trouble-item" key={item.symptom}>
                <strong>{item.symptom}</strong>
                <p><span>Cause:</span> {item.cause}</p>
                <p><span>Fix:</span> {item.fix}</p>
              </div>
            ))}
          </div>
        </article>
      )}

      {lesson.references && lesson.references.length > 0 && (
        <article className="panel rich-panel">
          <div className="panel-heading">
            <span className="step-number">
              <BookMarked size={15} />
            </span>
            <div>
              <h2>Engineering references</h2>
              <p>Official ROS 2 specifications and documentation.</p>
            </div>
          </div>
          <ul className="rich-ref-list">
            {lesson.references.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noreferrer">
                  {ref.label} <ExternalLink size={12} />
                </a>
              </li>
            ))}
          </ul>
        </article>
      )}
    </>
  );
}
