import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Infinity as InfinityIcon,
  RefreshCw,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { MasterType, QuizMode, QuizQuestion } from '../types/chemistry';
import {
  calculateMedicalScore,
  formatTimerState,
  MEDICAL_CORRECT_SCORE,
  MEDICAL_WRONG_PENALTY,
} from '../utils/quizEngine';

interface QuizModalProps {
  isOpen: boolean;
  type: MasterType | null;
  mode: QuizMode;
  questions: QuizQuestion[];
  onAnswerRecorded: (typeId: string, questionId: string, isCorrect: boolean, isStatic: boolean) => void;
  onRegenerateDynamic: (type: MasterType) => void;
  onRestartStatic: (type: MasterType) => void;
  onSwitchToDynamic?: (type: MasterType) => void;
  onClose: () => void;
}

const OPTION_LETTERS = ['ক', 'খ', 'গ', 'ঘ'] as const;

export const QuizModal: React.FC<QuizModalProps> = ({
  isOpen,
  type,
  mode,
  questions,
  onAnswerRecorded,
  onRegenerateDynamic,
  onRestartStatic,
  onSwitchToDynamic,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionWrong, setSessionWrong] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Reset session whenever a new question batch loads
  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setElapsedSeconds(0);
    setSessionCorrect(0);
    setSessionWrong(0);
    setIsFinished(false);
  }, [questions, type, mode, isOpen]);

  // 30-second countdown -> overtime counter (NO auto-reveal!)
  useEffect(() => {
    if (!isOpen || isFinished || selectedOption !== null || questions.length === 0) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, isFinished, selectedOption, questions.length, currentIndex]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !type || questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const timerState = formatTimerState(elapsedSeconds);
  const summary = calculateMedicalScore(sessionCorrect, sessionWrong, 0);

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const isCorrect = idx === currentQ.correctIndex;
    if (isCorrect) {
      setSessionCorrect((c) => c + 1);
    } else {
      setSessionWrong((w) => w + 1);
    }
    onAnswerRecorded(type.id, currentQ.id, isCorrect, mode === 'static');
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setElapsedSeconds(0);
    } else {
      setIsFinished(true);
    }
  };

  const formattedSessionNet =
    summary.netScore >= 0 ? `+${summary.netScore.toFixed(2)}` : summary.netScore.toFixed(2);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/85 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <span
                className={`inline-flex items-center gap-1 ${
                  mode === 'dynamic' ? 'text-[var(--accent-amber)]' : 'text-[var(--accent-sage)]'
                }`}
              >
                {mode === 'dynamic' ? (
                  <>
                    <InfinityIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>ইনফিনিট ক্যালকুলেটর-ফ্রি প্র্যাকটিস</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>বোর্ড ও MAT প্রশ্নব্যাংক</span>
                  </>
                )}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">সঠিক +{MEDICAL_CORRECT_SCORE.toFixed(2)} / ভুল -{MEDICAL_WRONG_PENALTY.toFixed(2)}</span>
            </div>
            <h2 id="quiz-modal-title" className="mt-0.5 truncate text-[16px] font-bold text-[var(--text-primary)]">
              টাইপ {type.typeNumber}: {type.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="কুইজ বন্ধ করুন"
            className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {!isFinished ? (
          <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Progress & 30s Timer Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm tabular-nums">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span>
                  প্রশ্ন <strong className="text-[var(--text-primary)]">{currentIndex + 1}</strong> /{' '}
                  {questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  নেট:{' '}
                  <strong
                    className={
                      summary.netScore < 0
                        ? 'text-[var(--accent-terracotta)]'
                        : 'text-[var(--accent-sage)]'
                    }
                  >
                    {formattedSessionNet}
                  </strong>
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 font-chem text-sm font-semibold ${
                  timerState.isOvertime
                    ? 'text-[var(--accent-terracotta)]'
                    : timerState.secondsValue <= 10
                    ? 'text-[var(--accent-amber)]'
                    : 'text-[var(--text-secondary)]'
                }`}
                aria-label="প্রশ্নের সময়"
              >
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{timerState.label}</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-200"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            {/* Source metadata */}
            <div className="mt-4 text-xs font-medium text-[var(--text-muted)]">
              উৎস: {currentQ.sourceTag}
            </div>

            {/* Question Stem */}
            <p className="mt-1.5 text-[18px] font-semibold leading-[1.72] text-[var(--text-primary)] sm:text-[19px]">
              {currentQ.question}
            </p>

            {/* 4 Unique Options */}
            <div className="mt-5 space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const isAnswered = selectedOption !== null;
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === currentQ.correctIndex;

                let stateClasses =
                  'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]';

                if (isAnswered) {
                  if (isCorrectOpt) {
                    stateClasses =
                      'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--text-primary)]';
                  } else if (isSelected && !isCorrectOpt) {
                    stateClasses =
                      'border-[var(--accent-terracotta)] bg-[var(--accent-terracotta-soft)] text-[var(--text-primary)]';
                  } else {
                    stateClasses =
                      'border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 text-[var(--text-muted)]';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-[16.5px] leading-[1.6] transition-colors duration-150 ${stateClasses} ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-secondary)]">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span>{opt}</span>
                    </span>

                    {isAnswered && isCorrectOpt && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-sage)] shrink-0">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        সঠিক
                      </span>
                    )}
                    {isAnswered && isSelected && !isCorrectOpt && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-terracotta)] shrink-0">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        ভুল (-0.25)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Explanation + Shortcut Box after answering */}
            {selectedOption !== null && (
              <div className="mt-5 space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
                <div className="flex items-center justify-between gap-2 text-sm font-bold">
                  {selectedOption === currentQ.correctIndex ? (
                    <span className="text-[var(--accent-sage)]">
                      ✓ সঠিক উত্তর! (+1.00 নম্বর)
                    </span>
                  ) : (
                    <span className="text-[var(--accent-terracotta)]">
                      ✕ ভুল উত্তর (−0.25 নম্বর) — সঠিক উত্তর: {OPTION_LETTERS[currentQ.correctIndex]}
                    </span>
                  )}
                </div>

                <p className="text-[16px] leading-[1.75] text-[var(--text-primary)]">
                  <strong className="font-semibold text-[var(--text-secondary)]">ব্যাখ্যা: </strong>
                  {currentQ.explanation}
                </p>

                <div className="flex items-start gap-2 rounded-md border border-[var(--accent-sage-border)] bg-[var(--accent-sage-soft)] px-3.5 py-2.5 text-[15.5px] leading-[1.7] text-[var(--text-primary)]">
                  <Zap className="mt-1 h-4 w-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-[var(--accent-sage)]">শর্টকাট: </strong>
                    {currentQ.shortcutTrick}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Summary View */
          <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
            <div className="text-center">
              <div className="text-sm font-medium text-[var(--text-secondary)]">
                প্র্যাকটিস সম্পন্ন হয়েছে
              </div>
              <h3 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                নেট স্কোর:{' '}
                <span
                  className={`tabular-nums ${
                    summary.netScore < 0
                      ? 'text-[var(--accent-terracotta)]'
                      : 'text-[var(--accent-sage)]'
                  }`}
                >
                  {formattedSessionNet}
                </span>{' '}
                / {questions.length}
              </h3>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 text-center tabular-nums">
              <div className="rounded-lg border border-[var(--accent-sage-border)] bg-[var(--accent-sage-soft)] p-4">
                <div className="text-2xl font-bold text-[var(--accent-sage)]">{summary.correct}</div>
                <div className="mt-1 text-sm text-[var(--text-secondary)]">সঠিক (+1.00)</div>
              </div>
              <div className="rounded-lg border border-[var(--accent-terracotta-border)] bg-[var(--accent-terracotta-soft)] p-4">
                <div className="text-2xl font-bold text-[var(--accent-terracotta)]">
                  {summary.wrong}
                </div>
                <div className="mt-1 text-sm text-[var(--text-secondary)]">ভুল (−0.25)</div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
                <div className="text-2xl font-bold text-[var(--accent-amber)]">
                  {summary.accuracyPercent}%
                </div>
                <div className="mt-1 text-sm text-[var(--text-secondary)]">সঠিকতার হার</div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {mode === 'dynamic' ? (
                <button
                  type="button"
                  onClick={() => onRegenerateDynamic(type)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--btn-amber-bg)] px-5 py-2.5 text-[15.5px] font-semibold text-[var(--btn-amber-text)] transition-colors hover:bg-[var(--btn-amber-hover)] cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>নতুন ১০টি জেনারেট করো</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onRestartStatic(type)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--btn-primary-bg)] px-5 py-2.5 text-[15.5px] font-semibold text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>আবার প্র্যাকটিস করো</span>
                  </button>
                  {type.hasDynamicGenerator && onSwitchToDynamic && (
                    <button
                      type="button"
                      onClick={() => onSwitchToDynamic(type)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[var(--accent-amber-border)] bg-[var(--accent-amber-soft)] px-5 py-2.5 text-[15.5px] font-semibold text-[var(--accent-amber)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      <InfinityIcon className="h-4 w-4" aria-hidden="true" />
                      <span>এক্সট্রা ১০টি জেনারেট করো</span>
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-2.5 text-[15.5px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                নোটে ফিরে যাও
              </button>
            </div>
          </div>
        )}

        {/* Footer Action Bar (only during active question) */}
        {!isFinished && (
          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-3.5 sm:px-6">
            <span className="text-sm text-[var(--text-secondary)]">
              {selectedOption === null
                ? 'সঠিক অপশনটি বেছে নাও (সময় শেষ হলেও অটো-রিভিল হবে না)'
                : 'ব্যাখ্যা পড়ে পরবর্তী প্রশ্নে যাও'}
            </span>

            <button
              type="button"
              disabled={selectedOption === null}
              onClick={handleNext}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedOption === null
                  ? 'bg-[var(--bg-hover)] text-[var(--text-muted)] cursor-not-allowed'
                  : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] cursor-pointer'
              }`}
            >
              <span>{currentIndex + 1 < questions.length ? 'পরবর্তী প্রশ্ন' : 'ফলাফল দেখো'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
