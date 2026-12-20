import { CHAPTERS } from './chapters';
import { QUESTIONS_CH1 } from './questions_ch1';
import { QUESTIONS_CH2 } from './questions_ch2';
import { QUESTIONS_CH3 } from './questions_ch3';
import type { ChapterId, ChapterMeta, MasterType, QuizQuestion } from '../types/chemistry';

export { CHAPTERS };

export const ALL_MASTER_TYPES: MasterType[] = CHAPTERS.flatMap((ch) => ch.types);

export const ALL_STATIC_QUESTIONS: QuizQuestion[] = [
  ...QUESTIONS_CH1,
  ...QUESTIONS_CH2,
  ...QUESTIONS_CH3,
];

export const QUESTIONS_BY_TYPE: Record<string, QuizQuestion[]> = ALL_STATIC_QUESTIONS.reduce(
  (acc, q) => {
    if (!acc[q.typeId]) {
      acc[q.typeId] = [];
    }
    acc[q.typeId].push(q);
    return acc;
  },
  {} as Record<string, QuizQuestion[]>
);

export function getChapterById(id: ChapterId): ChapterMeta {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
}

export function getStaticQuestionsForType(typeId: string): QuizQuestion[] {
  return QUESTIONS_BY_TYPE[typeId] ?? [];
}

export function getMasterTypeById(typeId: string): MasterType | undefined {
  return ALL_MASTER_TYPES.find((t) => t.id === typeId);
}

export const TOTAL_MASTER_TYPES = ALL_MASTER_TYPES.length;
export const TOTAL_STATIC_MCQS = ALL_STATIC_QUESTIONS.length;
export const TOTAL_HIGHEST_TYPES = ALL_MASTER_TYPES.filter((t) => t.importance === 'highest').length;
export const TOTAL_DYNAMIC_TYPES = ALL_MASTER_TYPES.filter((t) => t.hasDynamicGenerator).length;
