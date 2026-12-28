import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface GameTimerBadgeProps {
  startedAt?: string | null;
  dark?: boolean;
}

export const GameTimerBadge: React.FC<GameTimerBadgeProps> = ({ startedAt, dark = false }) => {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!startedAt) {
      setElapsedSec(0);
      return;
    }

    const startMs = new Date(startedAt).getTime();
    if (Number.isNaN(startMs)) return;

    const update = () => {
      const diff = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
      setElapsedSec(diff);
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  if (!startedAt) return null;

  const hours = Math.floor(elapsedSec / 3600);
  const mins = Math.floor((elapsedSec % 3600) / 60);
  const secs = elapsedSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatted = hours > 0 ? `${hours}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;

  return (
    <div
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-black tabular-nums border ${
        dark
          ? 'bg-slate-800/90 border-slate-700/80 text-emerald-300'
          : 'bg-white border-purple-200/80 text-purple-900 shadow-xs'
      }`}
      title="Live Game Duration"
    >
      <Clock className={`w-3 h-3 ${dark ? 'text-emerald-400' : 'text-purple-600'}`} />
      <span>{formatted}</span>
    </div>
  );
};
