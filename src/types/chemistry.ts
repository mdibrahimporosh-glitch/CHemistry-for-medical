export type ImportanceLevel = 'highest' | 'medium' | 'moderate';

export type ChapterId = 'ch1' | 'ch2' | 'ch3';

export type ThemeMode = 'dark' | 'light';

export interface TableRow {
  cells: string[];
  swatchColor?: string;
  swatchLabel?: string;
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: TableRow[];
}

export interface MatExample {
  exam: string;
  question: string;
  answer: string;
  shortcutNote: string;
}

export interface MasterType {
  id: string;
  chapterId: ChapterId;
  typeNumber: number;
  title: string;
  subtitle: string;
  importance: ImportanceLevel;
  hasDynamicGenerator: boolean;
  dynamicLabel?: string;
  shortcutTitle: string;
  shortcutSteps: string[];
  mnemonic?: string;
  goldenFacts: string[];
  comparisonTable?: ComparisonTable;
  medicalTraps: string[];
  matExamples: MatExample[];
}

export interface ChapterMeta {
  id: ChapterId;
  rank: number;
  title: string;
  paperLabel: string;
  matQuestionCount10Yr: number;
  everyYearText: string;
  coreStrength: string;
  types: MasterType[];
}

export interface QuizQuestion {
  id: string;
  typeId: string;
  chapterId: ChapterId;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  shortcutTrick: string;
  sourceTag: string;
  isDynamic?: boolean;
}

export type QuizMode = 'static' | 'dynamic';

export interface TypeProgress {
  practiced: number;
  correct: number;
  wrong: number;
  netScore: number;
  mastered: boolean;
}

export interface UserProgress {
  totalPracticed: number;
  totalCorrect: number;
  totalWrong: number;
  netScore: number;
  byType: Record<string, TypeProgress>;
  recentQuestionIds: Record<string, string[]>;
}
