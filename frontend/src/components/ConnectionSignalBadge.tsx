import React, { useState } from 'react';
import { useGameStore } from '../store/useGameStore';

interface ConnectionSignalBadgeProps {
  dark?: boolean;
}

export const ConnectionSignalBadge: React.FC<ConnectionSignalBadgeProps> = ({ dark = false }) => {
  const networkStatus = useGameStore((state) => state.networkStatus);
  const latencyMs = useGameStore((state) => state.latencyMs);
  const pendingCount = useGameStore((state) => state.pendingCommands.length);
  const [showInfo, setShowInfo] = useState(false);

  const label =
    networkStatus === 'strong'
      ? `Strong${latencyMs ? ` (${latencyMs}ms)` : ''}`
      : networkStatus === 'weak'
      ? `Weak${latencyMs ? ` (${latencyMs}ms)` : ''}`
      : 'Offline / Too Slow';

  const containerClass = dark
    ? networkStatus === 'strong'
      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
      : networkStatus === 'weak'
      ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
      : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
    : networkStatus === 'strong'
    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
    : networkStatus === 'weak'
    ? 'bg-amber-50 border-amber-300 text-amber-800'
    : 'bg-rose-50 border-rose-300 text-rose-700';

  const activeColor =
    networkStatus === 'strong'
      ? 'bg-emerald-500'
      : networkStatus === 'weak'
      ? 'bg-amber-400'
      : 'bg-rose-500';

  const inactiveColor = dark ? 'bg-slate-700' : 'bg-slate-300';

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setShowInfo((v) => !v)}
        className={`flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-xl border text-[10px] font-black transition cursor-pointer ${containerClass}`}
        title={label}
        aria-label={`Network: ${label}`}
      >
        <span className="flex items-end gap-[2px] h-3">
          <span
            className={`w-[3px] h-1.5 rounded-xs ${activeColor} ${
              networkStatus === 'offline' ? 'animate-pulse' : ''
            }`}
          />
          <span
            className={`w-[3px] h-2.5 rounded-xs ${
              networkStatus === 'strong' || networkStatus === 'weak' ? activeColor : inactiveColor
            }`}
          />
          <span
            className={`w-[3px] h-3 rounded-xs ${
              networkStatus === 'strong' ? activeColor : inactiveColor
            }`}
          />
        </span>
        {pendingCount > 0 && <span className="text-[9px] leading-none">{pendingCount}Q</span>}
      </button>

      {showInfo && (
        <div
          onClick={() => setShowInfo(false)}
          className={`absolute right-0 mt-1.5 z-50 whitespace-nowrap px-2.5 py-1.5 rounded-xl text-[10px] font-bold shadow-lg border cursor-pointer ${
            dark
              ? 'bg-[#180C35] border-purple-800 text-white'
              : 'bg-white border-slate-200 text-[#1E1B4B]'
          }`}
        >
          {label}
          {pendingCount > 0 ? ` • ${pendingCount} queued` : ''}
        </div>
      )}
    </div>
  );
};
