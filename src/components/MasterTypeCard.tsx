import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Circle,
  Infinity as InfinityIcon,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { MasterType, TypeProgress } from '../types/chemistry';

interface MasterTypeCardProps {
  type: MasterType;
  chapterTitle: string;
  staticQuestionCount: number;
  progress?: TypeProgress;
  showChapterPrefix?: boolean;
  onStartStaticQuiz: (type: MasterType) => void;
  onStartDynamicQuiz: (type: MasterType) => void;
  onToggleMastered: (typeId: string) => void;
}

function getImportanceMeta(level: MasterType['importance']): {
  label: string;
  colorClass: string;
} {
  switch (level) {
    case 'highest':
      return {
        label: '🔥 সর্বোচ্চ গুরুত্ব',
        colorClass: 'text-[var(--accent-terracotta)]',
      };
    case 'medium':
      return {
        label: '⚡ মাঝারি গুরুত্ব',
        colorClass: 'text-[var(--accent-amber)]',
      };
    case 'moderate':
      return {
        label: '📌 মোটামুটি গুরুত্বপূর্ণ',
        colorClass: 'text-[var(--accent-sage)]',
      };
  }
}

export const MasterTypeCard: React.FC<MasterTypeCardProps> = ({
  type,
  chapterTitle,
  staticQuestionCount,
  progress,
  showChapterPrefix = false,
  onStartStaticQuiz,
  onStartDynamicQuiz,
  onToggleMastered,
}) => {
  const imp = getImportanceMeta(type.importance);
  const isMastered = progress?.mastered ?? false;
  const practiced = progress?.practiced ?? 0;

  return (
    <article
      id={`type-${type.id}`}
      className="min-w-0 scroll-mt-20 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 sm:p-7"
    >
      {/* Card Header: Clean inline metadata (zero pill sandwiches) */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            {showChapterPrefix && (
              <>
                <span className="font-medium text-[var(--text-secondary)]">{chapterTitle}</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
              </>
            )}
            <span className="font-semibold text-[var(--text-secondary)] tabular-nums">
              টাইপ {type.typeNumber}
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              ·
            </span>
            <span className={`font-medium ${imp.colorClass}`}>{imp.label}</span>
            {type.hasDynamicGenerator && (
              <>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-sage)]">
                  <InfinityIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>ইনফিনিট প্র্যাকটিস আছে</span>
                </span>
              </>
            )}
            {practiced > 0 && (
              <>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span className="text-[var(--text-secondary)] tabular-nums">
                  প্র্যাকটিস {practiced}টি
                </span>
              </>
            )}
          </div>

          <h3 className="mt-2 text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-[22px]">
            {type.title}
          </h3>
          <p className="mt-1 text-[15px] text-[var(--text-secondary)]">{type.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onToggleMastered(type.id)}
          aria-pressed={isMastered}
          aria-label={
            isMastered
              ? `টাইপ ${type.typeNumber} সম্পন্ন চিহ্ন সরান`
              : `টাইপ ${type.typeNumber} সম্পন্ন হিসেবে চিহ্নিত করুন`
          }
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
            isMastered
              ? 'border-[var(--accent-sage-border)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
          }`}
        >
          {isMastered ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Circle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{isMastered ? 'সম্পন্ন' : 'পড়া বাকি'}</span>
        </button>
      </div>

      {/* Section 1: Best Calculator-Free Shortcut Box (Hairline border, no thick left bar) */}
      <section className="mt-5 rounded-lg border border-[var(--accent-sage-border)] bg-[var(--accent-sage-soft)] p-4 sm:p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold text-[var(--accent-sage)]">
          <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h4>{type.shortcutTitle}</h4>
        </div>
        <ul className="mt-3 space-y-2.5 text-[16.5px] leading-[1.78] text-[var(--text-primary)]">
          {type.shortcutSteps.map((step, idx) => (
            <li key={idx} className="flex gap-2.5">
              <span className="font-chem text-sm font-semibold text-[var(--accent-sage)] mt-1 shrink-0 tabular-nums">
                {idx + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
        {type.mnemonic && (
          <div className="mt-3.5 border-t border-[var(--accent-sage-border)] pt-3 text-[16px] leading-[1.75] text-[var(--text-primary)]">
            <span className="font-semibold text-[var(--accent-amber)]">মনে রাখার ছন্দ: </span>
            <span>{type.mnemonic}</span>
          </div>
        )}
      </section>

      {/* Section 2: Golden Facts (Generous eye-comfort reading typography) */}
      <section className="mt-6">
        <h4 className="text-[16px] font-bold text-[var(--text-primary)]">
          ১ নজরে মূল সূত্র ও গোল্ডেন ফ্যাক্ট
        </h4>
        <ul className="mt-3 space-y-2.5 text-[17px] leading-[1.8] text-[var(--text-primary)]">
          {type.goldenFacts.map((fact, idx) => (
            <li key={idx} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)] shrink-0"
              />
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Section 3: Comparison Table (with optional Flame / Spectrum color swatches) */}
      {type.comparisonTable && (
        <section className="mt-6">
          <h4 className="mb-3 text-[16px] font-bold text-[var(--text-primary)]">
            {type.comparisonTable.title}
          </h4>
          <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
            <table className="w-full border-collapse text-left text-[15.5px] leading-[1.65]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-secondary)]">
                  {type.comparisonTable.headers.map((h) => (
                    <th key={h} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {type.comparisonTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="bg-[var(--bg-card)]">
                    {row.cells.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 ${
                          cIdx === 0
                            ? 'font-semibold text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {cIdx === 1 && row.swatchColor ? (
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="inline-block h-3.5 w-3.5 rounded-sm border border-[var(--border-strong)] shrink-0"
                              style={{ backgroundColor: row.swatchColor }}
                              aria-hidden="true"
                            />
                            <span className="text-[var(--text-primary)]">{cell}</span>
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Section 4: Medical Traps */}
      <section className="mt-6 rounded-lg border border-[var(--accent-terracotta-border)] bg-[var(--accent-terracotta-soft)] p-4 sm:p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold text-[var(--accent-terracotta)]">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h4>মেডিকেল ফাঁদ ও ইনফরমেশন টুইস্ট</h4>
        </div>
        <ul className="mt-2.5 space-y-2 text-[16px] leading-[1.76] text-[var(--text-primary)]">
          {type.medicalTraps.map((trap, idx) => (
            <li key={idx} className="flex gap-2.5">
              <span aria-hidden="true" className="text-[var(--accent-terracotta)] font-bold">
                •
              </span>
              <span>{trap}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Section 5: Real MAT/DAT Examples */}
      <section className="mt-6">
        <h4 className="text-[16px] font-bold text-[var(--text-primary)]">
          আসল MAT / DAT উদাহরণ
        </h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {type.matExamples.map((ex, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4"
            >
              <div className="text-xs font-semibold text-[var(--accent-amber)]">{ex.exam}</div>
              <p className="mt-1.5 text-[16px] font-medium leading-[1.7] text-[var(--text-primary)]">
                {ex.question}
              </p>
              <div className="mt-2.5 border-t border-[var(--border-hairline)] pt-2 text-[15px] leading-[1.65]">
                <span className="font-semibold text-[var(--accent-sage)]">উত্তর: {ex.answer}</span>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{ex.shortcutNote}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Practice Action Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-5">
        <button
          type="button"
          onClick={() => onStartStaticQuiz(type)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--btn-primary-bg)] px-4 py-2.5 text-[15px] font-semibold text-[var(--btn-primary-text)] transition-colors duration-150 hover:bg-[var(--btn-primary-hover)] cursor-pointer"
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>বোর্ড ও MAT প্র্যাকটিস ({staticQuestionCount}টি MCQ)</span>
        </button>

        {type.hasDynamicGenerator && (
          <button
            type="button"
            onClick={() => onStartDynamicQuiz(type)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--accent-amber-border)] bg-[var(--accent-amber-soft)] px-4 py-2.5 text-[15px] font-semibold text-[var(--accent-amber)] transition-colors duration-150 hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <InfinityIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>এক্সট্রা প্র্যাকটিস জেনারেট করো (নতুন ১০টি)</span>
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
};
