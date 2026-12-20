import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="অফলাইন অ্যাপ ইনস্টল করুন"
        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-sage-border)] bg-[var(--accent-sage-soft)] px-3 py-1.5 text-sm font-medium text-[var(--accent-sage)] transition-colors duration-150 hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">ইনস্টল</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="আইফোনে অফলাইন ইনস্টল নির্দেশিকা"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">ইনস্টল</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-[var(--text-primary)]">
              <div className="flex items-center justify-between gap-3">
                <h3 id="ios-install-title" className="text-lg font-semibold">
                  আইফোন / আইপ্যাডে ইনস্টল করুন
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="বন্ধ করুন"
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-[16px] leading-[1.7] text-[var(--text-secondary)] list-decimal pl-5">
                <li>Safari ব্রাউজারের নিচে <strong>Share</strong> আইকনে ট্যাপ করুন।</li>
                <li>নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।</li>
                <li>ইনস্টল হলে ইন্টারনেট ছাড়াই পুরোপুরি অফলাইনে পড়তে পারবেন।</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-[var(--btn-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] cursor-pointer"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
