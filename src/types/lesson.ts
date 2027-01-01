export interface LessonDerivation {
  readonly title: string;
  readonly equation: string;
  readonly explanation: string;
}

export interface LessonExperiment {
  readonly title: string;
  readonly setup: string;
  readonly expectedResult: string;
  readonly measuredNote: string;
}

export interface LessonTroubleshootingItem {
  readonly symptom: string;
  readonly cause: string;
  readonly fix: string;
}

export interface LessonReference {
  readonly label: string;
  readonly url: string;
}

export type Lesson = {
  id: string;
  title: string;
  description: string;
  level: string;
  icon: string;
  phase: string;
  duration: string;
  objectives: string[];
  explanation: string;
  example: string;
  output: string;
  quiz: string;
  options: string[];
  answer: number;
  why: string;
  industrial: string;
  // M14 University-Grade Curriculum Extensions (optional for backward compatibility)
  prerequisites?: string[];
  derivations?: LessonDerivation[];
  pythonExample?: string;
  cppExample?: string;
  experiment?: LessonExperiment;
  troubleshooting?: LessonTroubleshootingItem[];
  references?: LessonReference[];
};
export type Lesson = { id: string; title: string; description: string; level: string; icon: string; phase: string; duration: string; objectives: string[]; explanation: string; example: string; output: string; quiz: string; options: string[]; answer: number; why: string; industrial: string; practice?: { task: string; evidence: string; reference: { label: string; url: string } } };
