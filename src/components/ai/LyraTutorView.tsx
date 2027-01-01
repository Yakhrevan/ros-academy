import { useState } from 'react';
import { Send, ShieldCheck } from 'lucide-react';
import { generateGroundedTutorReply, type TutorReply } from '../../features/ai/lyraTutor';
import { lessons } from '../../data/curriculum';

interface LyraTutorViewProps {
  onOpenLessonById: (id: string) => void;
}

export default function LyraTutorView({ onOpenLessonById }: LyraTutorViewProps) {
  const [query, setQuery] = useState('Explain SE(3) transforms and TF2');
  const [history, setHistory] = useState<Array<{ q: string; reply: TutorReply }>>(() => [
    {
      q: 'Explain SE(3) transforms and TF2',
      reply: generateGroundedTutorReply('Explain SE(3) transforms and TF2', { activeRoute: '#/ai-tutor', nativeRosConnected: false }, lessons),
    },
  ]);

  const handleAsk = () => {
    if (!query.trim()) return;
    const reply = generateGroundedTutorReply(query, { activeRoute: '#/ai-tutor', nativeRosConnected: false }, lessons);
    setHistory((prev) => [...prev, { q: query, reply }]);
    setQuery('');
  };

  return (
    <section className="math-lab" aria-label="LYRA AI Tutor">
      <div className="page-heading">
        <span className="eyebrow">M24 · LYRA AI TUTOR · TAMIL &amp; ENGLISH · GROUNDED CITATIONS</span>
        <h1>LYRA Robotics AI Tutor</h1>
        <p>Ask robotics engineering questions in English or Tamil. Responses cite published lessons and distinguish simulation from native ROS 2 execution.</p>
      </div>

      <div className="panel" style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="text"
            aria-label="Ask LYRA AI Tutor"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAsk(); }}
            placeholder="Ask in English or Tamil (e.g. PID controller epdi work aaguthu?)"
            style={{ flex: 1, minWidth: 220, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--text)' }}
          />
          <button type="button" className="button-primary" onClick={handleAsk}>
            <Send size={14} /> Ask Tutor
          </button>
        </div>
        <p className="runtime-security-note">
          <ShieldCheck size={14} /> Tool-execution guard active: physical robot commands and host shell execution are blocked.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {history.slice().reverse().map((item, idx) => (
          <article className="panel" key={idx} style={{ display: 'grid', gap: 8 }}>
            <strong style={{ fontSize: 13 }}>Q: {item.q}</strong>
            <p className="body-copy">{item.reply.answer}</p>
            {item.reply.safetyNotice && <p className="math-warn">{item.reply.safetyNotice}</p>}
            {item.reply.citations.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {item.reply.citations.map((c) => (
                  <button key={c.id} type="button" className="button-secondary" onClick={() => onOpenLessonById(c.id)}>
                    Open: {c.title}
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
