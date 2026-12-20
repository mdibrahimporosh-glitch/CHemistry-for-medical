import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, Flame, Infinity as InfinityIcon } from 'lucide-react';
import {
  ALL_MASTER_TYPES,
  CHAPTERS,
  getChapterById,
  getStaticQuestionsForType,
  TOTAL_DYNAMIC_TYPES,
  TOTAL_HIGHEST_TYPES,
  TOTAL_MASTER_TYPES,
  TOTAL_STATIC_MCQS,
} from './data';
import type {
  ChapterId,
  ImportanceLevel,
  MasterType,
  QuizMode,
  QuizQuestion,
  ThemeMode,
  UserProgress,
} from './types/chemistry';
import { generateDynamicQuiz } from './utils/chemMathGenerator';
import { buildAntiRepeatDeck } from './utils/quizEngine';
import {
  createEmptyProgress,
  loadProgress,
  loadTheme,
  recordAnswerInProgress,
  saveProgress,
  saveTheme,
  toggleTypeMasteredInProgress,
} from './utils/storage';
import { Header } from './components/Header';
import { MasterTypeCard } from './components/MasterTypeCard';
import { CheatsheetModal } from './components/CheatsheetModal';
import { QuizModal } from './components/QuizModal';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { OfflineIndicator } from './components/OfflineIndicator';

type ImportanceFilter = 'all' | ImportanceLevel;

interface ActiveQuizState {
  type: MasterType;
  mode: QuizMode;
  questions: QuizQuestion[];
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeChapterId, setActiveChapterId] = useState<ChapterId>('ch1');
  const [importanceFilter, setImportanceFilter] = useState<ImportanceFilter>('all');
  const [crashMode, setCrashMode] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  const [cheatsheetOpen, setCheatsheetOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizState | null>(null);

  // Sync eye-comfort Warm Charcoal Dark / Kindle Warm Paper Light on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#181715' : '#F5F0E6');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const activeChapter = useMemo(() => getChapterById(activeChapterId), [activeChapterId]);

  const highestTypesAll = useMemo(
    () => ALL_MASTER_TYPES.filter((t) => t.importance === 'highest'),
    []
  );

  const masteredHighestCount = useMemo(
    () => highestTypesAll.filter((t) => progress.byType[t.id]?.mastered).length,
    [highestTypesAll, progress.byType]
  );

  const visibleTypes = useMemo(() => {
    if (crashMode) {
      return activeChapter.types.filter((t) => t.importance === 'highest');
    }
    if (importanceFilter === 'all') {
      return activeChapter.types;
    }
    return activeChapter.types.filter((t) => t.importance === importanceFilter);
  }, [activeChapter, crashMode, importanceFilter]);

  const chapterMasteredCount = useMemo(
    () => activeChapter.types.filter((t) => progress.byType[t.id]?.mastered).length,
    [activeChapter.types, progress.byType]
  );

  const handleStartStaticQuiz = (type: MasterType) => {
    const raw = getStaticQuestionsForType(type.id);
    const recent = progress.recentQuestionIds[type.id] ?? [];
    const deck = buildAntiRepeatDeck(raw, recent);
    setActiveQuiz({
      type,
      mode: 'static',
      questions: deck,
    });
  };

  const handleStartDynamicQuiz = (type: MasterType) => {
    const generated = generateDynamicQuiz(type.id, 10);
    setActiveQuiz({
      type,
      mode: 'dynamic',
      questions: generated,
    });
  };

  const handleAnswerRecorded = (
    typeId: string,
    questionId: string,
    isCorrect: boolean,
    isStatic: boolean
  ) => {
    setProgress((prev) => recordAnswerInProgress(prev, typeId, questionId, isCorrect, isStatic));
  };

  const handleToggleMastered = (typeId: string) => {
    setProgress((prev) => toggleTypeMasteredInProgress(prev, typeId));
  };

  const handleConfirmReset = () => {
    const empty = createEmptyProgress();
    setProgress(empty);
    setResetOpen(false);
  };

  const crashPercent =
    TOTAL_HIGHEST_TYPES > 0 ? Math.round((masteredHighestCount / TOTAL_HIGHEST_TYPES) * 100) : 0;

  return (
    <div id="top" className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header
        theme={theme}
        totalPracticed={progress.totalPracticed}
        netScore={progress.netScore}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenCheatsheet={() => setCheatsheetOpen(true)}
        onRequestReset={() => setResetOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {/* Hero Overview */}
        <section className="border-b border-[var(--border-hairline)] pb-6">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--accent-sage)]">
              MBBS / MAT / DAT ১০০% অফলাইন প্রস্তুতি
            </span>
            <span aria-hidden="true">·</span>
            <span>১০ বছরে ৯৪টি প্রশ্ন (জৈব বাদে ~৪৯% কাভারেজ)</span>
          </div>

          <h1 className="mt-2 max-w-3xl text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl [text-wrap:balance]">
            MedChem Master — মেডিকেল রসায়ন শীর্ষ ৩ অধ্যায়
          </h1>

          <p className="mt-2 max-w-3xl text-[16.5px] leading-[1.78] text-[var(--text-secondary)]">
            ক্যালকুলেটর ছাড়া মুখে মুখে হিসাবের শর্টকাট, মেডিকেল ফাঁদ, আসল MAT/DAT প্রশ্নব্যাংক এবং
            অসীম নতুন অঙ্ক জেনারেটর — দীর্ঘক্ষণ চোখের আরামে পড়ার জন্য তৈরি।
          </p>

          {/* Live Quantitative Coverage Strip (clean hairline grid, tabular numbers) */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3">
              <div className="text-xs text-[var(--text-secondary)]">শীর্ষ অধ্যায়</div>
              <div className="mt-0.5 text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {CHAPTERS.length}টি
              </div>
              <div className="text-xs text-[var(--text-muted)]">প্রতি বছর ১০/১০ কমন</div>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3">
              <div className="text-xs text-[var(--text-secondary)]">মোট মাস্টার টাইপ</div>
              <div className="mt-0.5 text-xl font-bold text-[var(--accent-sage)] tabular-nums">
                {TOTAL_MASTER_TYPES}টি
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                সর্বোচ্চ গুরুত্ব {TOTAL_HIGHEST_TYPES}টি
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3">
              <div className="text-xs text-[var(--text-secondary)]">বোর্ড ও MAT প্রশ্নব্যাংক</div>
              <div className="mt-0.5 text-xl font-bold text-[var(--accent-amber)] tabular-nums">
                {TOTAL_STATIC_MCQS}টি MCQ
              </div>
              <div className="text-xs text-[var(--text-muted)]">ব্যাখ্যা ও শর্টকাটসহ</div>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3">
              <div className="text-xs text-[var(--text-secondary)]">ইনফিনিট জেনারেটর</div>
              <div className="mt-0.5 text-xl font-bold text-[var(--accent-terracotta)] tabular-nums">
                {TOTAL_DYNAMIC_TYPES}টি টাইপে
              </div>
              <div className="text-xs text-[var(--text-muted)]">অসীম ক্যালকুলেটর-ফ্রি অঙ্ক</div>
            </div>
          </div>

          {/* Mobile Compact Score Readout */}
          <div className="mt-3 flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2.5 text-sm tabular-nums md:hidden">
            <span className="text-[var(--text-secondary)]">
              মোট প্র্যাকটিস:{' '}
              <strong className="text-[var(--text-primary)]">{progress.totalPracticed}টি</strong>
            </span>
            <span className="text-[var(--text-secondary)]">
              নেট স্কোর:{' '}
              <strong
                className={
                  progress.netScore < 0
                    ? 'text-[var(--accent-terracotta)]'
                    : 'text-[var(--accent-sage)]'
                }
              >
                {progress.netScore >= 0
                  ? `+${progress.netScore.toFixed(2)}`
                  : progress.netScore.toFixed(2)}
              </strong>
            </span>
          </div>
        </section>

        {/* Chapter Tabs (#1, #2, #3) */}
        <section className="mt-6" aria-label="অধ্যায় নির্বাচন">
          <div className="grid gap-3 md:grid-cols-3" role="tablist" aria-label="শীর্ষ ৩ অধ্যায়">
            {CHAPTERS.map((ch) => {
              const isSelected = ch.id === activeChapterId;
              const chMastered = ch.types.filter((t) => progress.byType[t.id]?.mastered).length;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveChapterId(ch.id)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2 text-xs font-semibold">
                    <span className={isSelected ? 'text-[var(--accent-sage)]' : 'text-[var(--text-secondary)]'}>
                      র‍্যাংক #{ch.rank} · {ch.paperLabel}
                    </span>
                    <span className="text-[var(--accent-amber)] tabular-nums">
                      ১০ বছরে {ch.matQuestionCount10Yr}টি
                    </span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
                    {ch.title}
                  </div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)] tabular-nums">
                    {ch.types.length}টি টাইপ · সম্পন্ন {chMastered}/{ch.types.length}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filter Bar + 2-Day Crash Mode Toggle */}
        <section
          className="mt-5 flex flex-col gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 sm:flex-row sm:items-center sm:justify-between"
          aria-label="গুরুত্ব ফিল্টার ও ক্র্যাশ মোড"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'সব টাইপ' },
                { id: 'highest', label: '🔥 সর্বোচ্চ' },
                { id: 'medium', label: '⚡ মাঝারি' },
                { id: 'moderate', label: '📌 মোটামুটি' },
              ] as const
            ).map((tab) => {
              const active = !crashMode && importanceFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCrashMode(false);
                    setImportanceFilter(tab.id);
                  }}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCrashMode((prev) => !prev)}
            aria-pressed={crashMode}
            className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border px-4 py-1.5 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              crashMode
                ? 'border-[var(--accent-terracotta)] bg-[var(--accent-terracotta-soft)] text-[var(--accent-terracotta)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>২ দিনের ক্র্যাশ মোড {crashMode ? 'চালু' : ''}</span>
          </button>
        </section>

        {/* 2-Day Crash Mode Progress Banner */}
        {crashMode && (
          <section
            className="mt-4 rounded-xl border border-[var(--accent-terracotta-border)] bg-[var(--accent-terracotta-soft)] p-4 sm:p-5"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[16.5px] font-bold text-[var(--accent-terracotta)]">
                  🔥 ২ দিনের ক্র্যাশ মোড সক্রিয় — শুধু সর্বোচ্চ গুরুত্বের টাইপ দেখানো হচ্ছে
                </h2>
                <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                  ৩ অধ্যায়ের মোট {TOTAL_HIGHEST_TYPES}টি সর্বোচ্চ গুরুত্বের টাইপ শেষ করলেই অধিকাংশ
                  মেডিকেল প্রশ্ন কমন পাওয়া যায়।
                </p>
              </div>
              <div className="font-chem text-lg font-bold text-[var(--text-primary)] tabular-nums">
                {masteredHighestCount} / {TOTAL_HIGHEST_TYPES} ({crashPercent}%)
              </div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-card)]">
              <div
                className="h-full rounded-full bg-[var(--accent-terracotta)] transition-all duration-200"
                style={{ width: `${crashPercent}%` }}
              />
            </div>
          </section>
        )}

        {/* Active Chapter Reading Workspace (Sidebar Index + Comfortable Measure Stream) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
          {/* Left Sticky Outline on Desktop */}
          <aside className="hidden lg:block lg:sticky lg:top-20 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <BookMarked className="h-4 w-4 text-[var(--accent-sage)]" aria-hidden="true" />
              <span>{activeChapter.title}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeChapter.coreStrength}
            </p>
            <div className="mt-3 text-xs text-[var(--text-muted)] tabular-nums">
              সম্পন্ন: {chapterMasteredCount} / {activeChapter.types.length} টাইপ
            </div>

            <nav className="mt-3 space-y-1 border-t border-[var(--border-hairline)] pt-3" aria-label="টাইপ সূচিপত্র">
              {visibleTypes.map((t) => {
                const done = progress.byType[t.id]?.mastered;
                return (
                  <a
                    key={t.id}
                    href={`#type-${t.id}`}
                    className="flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-sm leading-snug text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  >
                    <span className="line-clamp-2">
                      <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                        {t.typeNumber}.
                      </span>{' '}
                      {t.title}
                    </span>
                    <span className="shrink-0 text-xs mt-0.5">
                      {done ? (
                        <span className="text-[var(--accent-sage)]" title="সম্পন্ন">
                          ✓
                        </span>
                      ) : t.hasDynamicGenerator ? (
                        <InfinityIcon
                          className="h-3.5 w-3.5 text-[var(--accent-amber)]"
                          aria-label="ইনফিনিট প্র্যাকটিস"
                        />
                      ) : null}
                    </span>
                  </a>
                );
              })}
            </nav>
          </aside>

          {/* Main Reading Column */}
          <div className="min-w-0 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                #{activeChapter.rank} {activeChapter.title}{' '}
                <span className="text-base font-normal text-[var(--text-secondary)]">
                  ({activeChapter.paperLabel})
                </span>
              </h2>
              <span className="text-sm text-[var(--text-secondary)] tabular-nums">
                প্রদর্শিত টাইপ: {visibleTypes.length}টি
              </span>
            </div>

            {visibleTypes.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-8 text-center">
                <p className="text-[16.5px] text-[var(--text-secondary)]">
                  এই ফিল্টারে কোনো টাইপ নেই।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCrashMode(false);
                    setImportanceFilter('all');
                  }}
                  className="mt-4 rounded-lg bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-semibold text-[var(--btn-primary-text)] cursor-pointer"
                >
                  সব টাইপ দেখাও
                </button>
              </div>
            ) : (
              visibleTypes.map((type) => (
                <MasterTypeCard
                  key={type.id}
                  type={type}
                  chapterTitle={activeChapter.title}
                  staticQuestionCount={getStaticQuestionsForType(type.id).length}
                  progress={progress.byType[type.id]}
                  onStartStaticQuiz={handleStartStaticQuiz}
                  onStartDynamicQuiz={handleStartDynamicQuiz}
                  onToggleMastered={handleToggleMastered}
                />
              ))
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-[var(--border-hairline)] py-6 text-center text-sm text-[var(--text-muted)]">
        MedChem Master — মেডিকেল রসায়ন শীর্ষ ৩ অধ্যায় · সম্পূর্ণ অফলাইন-রেডি (PWA)
      </footer>

      {/* Modals & Offline Indicator */}
      <CheatsheetModal isOpen={cheatsheetOpen} onClose={() => setCheatsheetOpen(false)} />

      <QuizModal
        isOpen={activeQuiz !== null}
        type={activeQuiz?.type ?? null}
        mode={activeQuiz?.mode ?? 'static'}
        questions={activeQuiz?.questions ?? []}
        onAnswerRecorded={handleAnswerRecorded}
        onRegenerateDynamic={handleStartDynamicQuiz}
        onRestartStatic={handleStartStaticQuiz}
        onSwitchToDynamic={handleStartDynamicQuiz}
        onClose={() => setActiveQuiz(null)}
      />

      <ResetConfirmModal
        isOpen={resetOpen}
        totalPracticed={progress.totalPracticed}
        onCancel={() => setResetOpen(false)}
        onConfirm={handleConfirmReset}
      />

      <OfflineIndicator />
    </div>
  );
}
