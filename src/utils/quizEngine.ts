import type { QuizQuestion } from '../types/chemistry';

export const MEDICAL_CORRECT_SCORE = 1.0;
export const MEDICAL_WRONG_PENALTY = 0.25;
export const QUIZ_TIME_LIMIT_SECONDS = 30;
export const ANTI_REPEAT_BUFFER_SIZE = 6;

export interface QuizScoreSummary {
  correct: number;
  wrong: number;
  skipped: number;
  netScore: number;
  accuracyPercent: number;
}

/**
 * Calculates medical admission net score: +1.00 for correct, -0.25 for wrong, 0 for skipped.
 */
export function calculateMedicalScore(
  correct: number,
  wrong: number,
  skipped = 0
): QuizScoreSummary {
  const rawNet = correct * MEDICAL_CORRECT_SCORE - wrong * MEDICAL_WRONG_PENALTY;
  const netScore = Math.round(rawNet * 100) / 100;
  const attempted = correct + wrong;
  const accuracyPercent = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  return {
    correct,
    wrong,
    skipped,
    netScore,
    accuracyPercent,
  };
}

/**
 * Builds a static quiz deck prioritizing questions NOT in the 6-question anti-repeat buffer,
 * then appending buffered ones at the end so the full deck stays available.
 */
export function buildAntiRepeatDeck(
  questions: readonly QuizQuestion[],
  recentIds: readonly string[],
  rng: () => number = Math.random
): QuizQuestion[] {
  const recentSet = new Set(recentIds.slice(-ANTI_REPEAT_BUFFER_SIZE));
  const fresh: QuizQuestion[] = [];
  const buffered: QuizQuestion[] = [];

  for (const q of questions) {
    if (recentSet.has(q.id)) {
      buffered.push(q);
    } else {
      fresh.push(q);
    }
  }

  const shuffleList = <T,>(arr: T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  return [...shuffleList(fresh), ...shuffleList(buffered)];
}

/**
 * Updates the rolling 6-question anti-repeat buffer for a given typeId.
 */
export function pushToAntiRepeatBuffer(
  existing: readonly string[],
  questionId: string,
  maxSize = ANTI_REPEAT_BUFFER_SIZE
): string[] {
  const filtered = existing.filter((id) => id !== questionId);
  filtered.push(questionId);
  return filtered.slice(-maxSize);
}

/**
 * Formats timer display: 30..0 countdown, then +1s, +2s overtime without auto-revealing.
 */
export function formatTimerState(elapsedSeconds: number): {
  isOvertime: boolean;
  label: string;
  secondsValue: number;
} {
  if (elapsedSeconds <= QUIZ_TIME_LIMIT_SECONDS) {
    const remaining = QUIZ_TIME_LIMIT_SECONDS - elapsedSeconds;
    return {
      isOvertime: false,
      label: `${remaining} সে.`,
      secondsValue: remaining,
    };
  }
  const overtime = elapsedSeconds - QUIZ_TIME_LIMIT_SECONDS;
  return {
    isOvertime: true,
    label: `+${overtime} সে. ওভারটাইম`,
    secondsValue: overtime,
  };
}
