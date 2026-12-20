import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg border border-[var(--accent-amber-border)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-medium text-[var(--accent-amber)]"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>অফলাইন মোড চালু — সব নোট ও প্র্যাকটিস সচল আছে</span>
    </div>
  );
};
