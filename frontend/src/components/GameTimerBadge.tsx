import React, { useEffect, useState } from 'react';
import { Clock, Pause } from 'lucide-react';

interface GameTimerBadgeProps {
  startedAt?: string | null;
  isPaused?: boolean;
  pausedAt?: string | null;
  totalPausedSeconds?: number;
  dark?: boolean;
}

export function computeElapsedSeconds(
  startedAt?: string | null,
  pausedOffsetSec = 0,
  isPaused = false,
  pausedAt?: string | null
): number {
  if (!startedAt) return 0;
  const startMs = new Date(startedAt).getTime();
  if (Number.isNaN(startMs)) return 0;
  const endMs = isPaused && pausedAt ? new Date(pausedAt).getTime() : Date.now();
  const rawSec = Math.floor((endMs - startMs) / 1000);
  return Math.max(0, rawSec - (pausedOffsetSec || 0));
}

export function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export const GameTimerBadge: React.FC<GameTimerBadgeProps> = ({
  startedAt,
  isPaused = false,
  pausedAt,
  totalPausedSeconds = 0,
  dark = false,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!startedAt) {
      setElapsedSec(0);
      return;
    }

    const update = () => {
      setElapsedSec(computeElapsedSeconds(startedAt, totalPausedSeconds, isPaused, pausedAt));
    };

    update();
    if (isPaused) return;
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [startedAt, isPaused, pausedAt, totalPausedSeconds]);

  if (!startedAt) return null;

  return (
    <div
      className={`inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-black tabular-nums border shrink-0 ${
        isPaused
          ? dark
            ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
            : 'bg-amber-50 border-amber-300 text-amber-800 shadow-xs'
          : dark
          ? 'bg-slate-800/90 border-slate-700/80 text-emerald-300'
          : 'bg-white border-purple-200/80 text-purple-900 shadow-xs'
      }`}
      title={isPaused ? 'Match Paused' : 'Live Match Duration'}
    >
      {isPaused ? (
        <Pause className="w-3 h-3" />
      ) : (
        <Clock className={`w-3 h-3 ${dark ? 'text-emerald-400' : 'text-purple-600'}`} />
      )}
      <span>{formatMmSs(elapsedSec)}</span>
    </div>
  );
};
