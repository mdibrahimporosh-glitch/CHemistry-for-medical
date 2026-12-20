import React, { useEffect, useRef, useState } from 'react';
import { Calculator, Moon, RotateCcw, Sun } from 'lucide-react';
import type { ThemeMode } from '../types/chemistry';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  theme: ThemeMode;
  totalPracticed: number;
  netScore: number;
  onToggleTheme: () => void;
  onOpenCheatsheet: () => void;
  onRequestReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  totalPracticed,
  netScore,
  onToggleTheme,
  onOpenCheatsheet,
  onRequestReset,
}) => {
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 56) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 10) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const formattedNet = netScore >= 0 ? `+${netScore.toFixed(2)}` : netScore.toFixed(2);

  return (
    <header
      className={`sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm transition-transform duration-200 ease-out ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Zone 1: Brand wordmark (single line) */}
        <a
          href="#top"
          className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
        >
          <span className="text-[var(--accent-sage)]">MedChem</span>
          <span>Master</span>
        </a>

        {/* Zone 2: Quiet inline score telemetry (tabular numbers, zero pills) */}
        <div
          className="hidden md:flex items-center gap-2 text-sm text-[var(--text-secondary)] tabular-nums whitespace-nowrap"
          aria-label="প্র্যাকটিস ও নেট স্কোর"
        >
          <span>
            প্র্যাকটিস:{' '}
            <strong className="font-semibold text-[var(--text-primary)]">{totalPracticed}</strong>
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span>
            নেট স্কোর:{' '}
            <strong
              className={`font-semibold ${
                netScore < 0 ? 'text-[var(--accent-terracotta)]' : 'text-[var(--accent-sage)]'
              }`}
            >
              {formattedNet}
            </strong>
          </span>
        </div>

        {/* Zone 3: Slim single-line utility actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCheatsheet}
            aria-label="ক্যালকুলেটর-ফ্রি চিটশিট খুলুন"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-amber-border)] bg-[var(--accent-amber-soft)] px-2.5 py-1.5 text-sm font-medium text-[var(--accent-amber)] transition-colors duration-150 hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>চিটশিট</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'ওয়ার্ম পেপার লাইট মোডে যান' : 'ওয়ার্ম চারকোল ডার্ক মোডে যান'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1.5 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-[var(--accent-amber)] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">পেপার</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[var(--accent-sage)] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">ডার্ক</span>
              </>
            )}
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={onRequestReset}
            aria-label="প্রগ্রেস রিসেট করুন"
            title="প্রগ্রেস রিসেট"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-2 text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--accent-terracotta)] shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
