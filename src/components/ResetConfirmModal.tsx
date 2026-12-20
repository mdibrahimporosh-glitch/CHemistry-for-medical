import React, { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

interface ResetConfirmModalProps {
  isOpen: boolean;
  totalPracticed: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  totalPracticed,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-[var(--text-primary)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="h-5 w-5 text-[var(--accent-terracotta)]" aria-hidden="true" />
            <h2 id="reset-dialog-title" className="text-lg font-semibold">
              প্রগ্রেস রিসেট করবেন?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="রিসেট ডায়ালগ বন্ধ করুন"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-[16px] leading-[1.75] text-[var(--text-secondary)]">
          আপনার এখন পর্যন্ত প্র্যাকটিস করা{' '}
          <strong className="font-semibold text-[var(--text-primary)] tabular-nums">
            {totalPracticed}টি
          </strong>{' '}
          প্রশ্নের স্কোর এবং সম্পন্ন (মাস্টার্ড) টাইপের তালিকা মুছে নতুন করে শুরু হবে।
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            বাতিল
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg border border-[var(--accent-terracotta-border)] bg-[var(--accent-terracotta-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent-terracotta)] transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            হ্যাঁ, রিসেট করুন
          </button>
        </div>
      </div>
    </div>
  );
};
