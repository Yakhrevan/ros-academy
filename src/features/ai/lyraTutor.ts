import type { Lesson } from '../../types/lesson';

export interface TutorContext {
  readonly activeLesson?: Lesson | null;
  readonly activeRoute: string;
  readonly nativeRosConnected: boolean;
}

export interface TutorReply {
  readonly language: 'ta' | 'en';
  readonly answer: string;
  readonly citations: readonly { readonly id: string; readonly title: string }[];
  readonly safetyNotice?: string;
}

const TAMIL_RANGE = /[\u0B80-\u0BFF]/;
const TAMIL_WORDS = /\b(enna|epdi|yen|vanakkam|sollu|puriyala|robotics|math|pid)\b/i;

export function detectTutorLanguage(query: string): 'ta' | 'en' {
  if (TAMIL_RANGE.test(query)) return 'ta';
  if (TAMIL_WORDS.test(query) && /\b(enna|epdi|yen|vanakkam|sollu|puriyala)\b/i.test(query)) return 'ta';
  return 'en';
}

/**
 * Grounded contextual robotics tutor (local deterministic fallback + optional LYRA endpoint hook).
 * Never executes arbitrary shell or physical robot commands.
 */
export function generateGroundedTutorReply(
  query: string,
  context: TutorContext,
  allLessons: readonly Lesson[],
): TutorReply {
  const language = detectTutorLanguage(query);
  const q = query.trim().toLowerCase();

  if (/\b(rm -rf|sudo|run on real robot|bypass estop|override safety)\b/i.test(q)) {
    return {
      language,
      answer:
        language === 'ta'
          ? 'பாதுகாப்பு விதிகளின்படி, நேரடி ரோபோ இயக்கமோ அல்லது அங்கீகரிக்கப்படாத சிஸ்டம் கட்டளைகளோ AI வழியாக இயக்கப்படாது.'
          : 'By safety policy, the AI Tutor cannot execute host shell commands, bypass safety interlocks, or command physical robots.',
      citations: [],
      safetyNotice: 'Blocked unauthorized execution request.',
    };
  }

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  const scored = allLessons
    .map((lesson) => {
      const hay = `${lesson.title} ${lesson.description} ${lesson.phase} ${lesson.objectives.join(' ')}`.toLowerCase();
      const score = tokens.reduce((acc, tok) => (hay.includes(tok) ? acc + 1 : acc), 0);
      return { lesson, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const citations = scored.map((s) => ({ id: s.lesson.id, title: s.lesson.title }));
  const top = scored[0]?.lesson ?? context.activeLesson ?? null;

  if (top) {
    const runtimeNote = context.nativeRosConnected
      ? 'Native ROS 2 Agent is connected.'
      : 'Running in browser simulation tier (not a live ROS 2 hardware runtime).';

    if (language === 'ta') {
      return {
        language,
        answer: `தொடர்புடைய பாடம்: "${top.title}" (${top.phase}). ${top.explanation} [${runtimeNote}]`,
        citations: citations.length > 0 ? citations : [{ id: top.id, title: top.title }],
      };
    }

    return {
      language,
      answer: `Based on "${top.title}" (${top.phase}): ${top.explanation} Key check: ${top.why} [${runtimeNote}]`,
      citations: citations.length > 0 ? citations : [{ id: top.id, title: top.title }],
    };
  }

  return {
    language,
    answer:
      language === 'ta'
        ? 'ROS 2, கணிதம் (SE(3), FK/IK), PID கட்டுப்பாடு, அல்லது URDF பற்றி கேளுங்கள். நான் பாடங்களின் அடிப்படையில் விளக்குகிறேன்.'
        : 'Ask about ROS 2 topics/QoS, TF2/SE(3) math, PID control, Nav2/SLAM, URDF, or diagnostics for grounded guidance.',
    citations: [],
  };
}
