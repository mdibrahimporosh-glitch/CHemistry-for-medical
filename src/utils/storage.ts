import type { ThemeMode, UserProgress } from '../types/chemistry';
import { MEDICAL_CORRECT_SCORE, MEDICAL_WRONG_PENALTY, pushToAntiRepeatBuffer } from './quizEngine';

const PROGRESS_KEY = 'medchem_master_progress_v1';
const THEME_KEY = 'medchem_master_theme_v1';

export function createEmptyProgress(): UserProgress {
  return {
    totalPracticed: 0,
    totalCorrect: 0,
    totalWrong: 0,
    netScore: 0,
    byType: {},
    recentQuestionIds: {},
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return createEmptyProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      totalPracticed: typeof parsed.totalPracticed === 'number' ? parsed.totalPracticed : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalWrong: typeof parsed.totalWrong === 'number' ? parsed.totalWrong : 0,
      netScore: typeof parsed.netScore === 'number' ? parsed.netScore : 0,
      byType: parsed.byType && typeof parsed.byType === 'object' ? parsed.byType : {},
      recentQuestionIds:
        parsed.recentQuestionIds && typeof parsed.recentQuestionIds === 'object'
          ? parsed.recentQuestionIds
          : {},
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function recordAnswerInProgress(
  prev: UserProgress,
  typeId: string,
  questionId: string,
  isCorrect: boolean,
  isStatic: boolean
): UserProgress {
  const delta = isCorrect ? MEDICAL_CORRECT_SCORE : -MEDICAL_WRONG_PENALTY;
  const existingType = prev.byType[typeId] ?? {
    practiced: 0,
    correct: 0,
    wrong: 0,
    netScore: 0,
    mastered: false,
  };

  const nextTypePracticed = existingType.practiced + 1;
  const nextTypeCorrect = existingType.correct + (isCorrect ? 1 : 0);
  const nextTypeWrong = existingType.wrong + (isCorrect ? 0 : 1);
  const nextTypeNet = Math.round((existingType.netScore + delta) * 100) / 100;
  const accuracy = nextTypePracticed > 0 ? nextTypeCorrect / nextTypePracticed : 0;
  const nextMastered = existingType.mastered || (nextTypePracticed >= 5 && accuracy >= 0.7);

  const nextRecent = isStatic
    ? {
        ...prev.recentQuestionIds,
        [typeId]: pushToAntiRepeatBuffer(prev.recentQuestionIds[typeId] ?? [], questionId),
      }
    : prev.recentQuestionIds;

  return {
    totalPracticed: prev.totalPracticed + 1,
    totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    totalWrong: prev.totalWrong + (isCorrect ? 0 : 1),
    netScore: Math.round((prev.netScore + delta) * 100) / 100,
    byType: {
      ...prev.byType,
      [typeId]: {
        practiced: nextTypePracticed,
        correct: nextTypeCorrect,
        wrong: nextTypeWrong,
        netScore: nextTypeNet,
        mastered: nextMastered,
      },
    },
    recentQuestionIds: nextRecent,
  };
}

export function toggleTypeMasteredInProgress(prev: UserProgress, typeId: string): UserProgress {
  const existing = prev.byType[typeId] ?? {
    practiced: 0,
    correct: 0,
    wrong: 0,
    netScore: 0,
    mastered: false,
  };

  return {
    ...prev,
    byType: {
      ...prev.byType,
      [typeId]: {
        ...existing,
        mastered: !existing.mastered,
      },
    },
  };
}

export function loadTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
