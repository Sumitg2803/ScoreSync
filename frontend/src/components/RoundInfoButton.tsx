import React, { useEffect, useState } from 'react';
import { Clock, ShieldAlert, Pause, Play } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { computeElapsedSeconds, formatMmSs } from './GameTimerBadge';

interface RoundInfoButtonProps {
  dark?: boolean;
}

export const RoundInfoButton: React.FC<RoundInfoButtonProps> = ({ dark = false }) => {
  const currentGame = useGameStore((state) => state.currentGame);
  const isHost = useGameStore((state) => state.isHost);
  const togglePauseGame = useGameStore((state) => state.togglePauseGame);

  const [isOpen, setIsOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [roundElapsed, setRoundElapsed] = useState(0);

  const roundStart = currentGame?.current_round_started_at || currentGame?.started_at;
  const isPaused = Boolean(currentGame?.is_paused);
  const pausedAt = currentGame?.paused_at;
  const roundPausedSec = currentGame?.round_paused_seconds || 0;

  useEffect(() => {
    if (!roundStart) {
      setRoundElapsed(0);
      return;
    }
    const update = () => {
      setRoundElapsed(computeElapsedSeconds(roundStart, roundPausedSec, isPaused, pausedAt));
    };
    update();
    if (isPaused) return;
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [roundStart, roundPausedSec, isPaused, pausedAt]);

  if (!currentGame) return null;

  const isPlayerMode = currentGame.score_entry_mode === 'player';
  const penaltyPts = currentGame.penalty_config?.proposed_penalty ?? 0;
  const mult = currentGame.penalty_config?.proposed_multiplier ?? 1;
  const currentRoundNumber = (currentGame.rounds?.length || 0) + 1;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center border transition cursor-pointer ${
          isPaused
            ? 'bg-amber-500 text-slate-950 border-amber-300 animate-pulse'
            : dark
            ? 'bg-slate-800/90 border-slate-700/80 text-purple-300 hover:bg-slate-700'
            : 'bg-white border-purple-200/80 text-purple-800 hover:bg-purple-50 shadow-xs'
        }`}
        title="Round Info, Penalty Rules & Pause"
        aria-label="Round Info"
      >
        i
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div
            className={`absolute right-0 mt-2 w-60 z-50 rounded-2xl p-3.5 shadow-2xl border space-y-2.5 text-left ${
              dark
                ? 'bg-[#180C35] border-purple-800/80 text-white'
                : 'bg-white border-purple-100 text-[#1E1B4B]'
            }`}
          >
            {/* Current Round Timer (starts from 00:00 each round) */}
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold flex items-center gap-1 ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
                <Clock className="w-3.5 h-3.5 text-purple-500" />
                <span>Round {currentRoundNumber} Timer</span>
              </span>
              <span className="text-xs font-black tabular-nums text-emerald-500">
                {formatMmSs(roundElapsed)}
              </span>
            </div>

            {/* Penalty & Multiplier Rules (in Player-Entry mode) */}
            {isPlayerMode && (
              <div className={`pt-2 border-t space-y-1.5 ${dark ? 'border-purple-900/60' : 'border-slate-100'}`}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className={`font-bold flex items-center gap-1 ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                    <span>Penalty</span>
                  </span>
                  <span className="font-black text-rose-500">{penaltyPts} pts</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className={`font-bold ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
                    Repeat Multiplier
                  </span>
                  <span className="font-black">
                    {mult <= 1 ? 'No Increase (1x)' : `${mult}x`}
                  </span>
                </div>
              </div>
            )}

            {/* Host-Only Pause / Resume Match Button */}
            {isHost && currentGame.status === 'in_progress' && (
              <button
                type="button"
                disabled={isToggling}
                onClick={async () => {
                  setIsToggling(true);
                  try {
                    await togglePauseGame();
                    setIsOpen(false);
                  } finally {
                    setIsToggling(false);
                  }
                }}
                className={`w-full py-2 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  isPaused
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-white" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isToggling ? 'Updating...' : isPaused ? 'Resume Match' : 'Pause Match'}</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
