import React, { useEffect, useState } from 'react';
import { Clock, ShieldAlert, X, Gamepad2, Eye, Volume2, VolumeX, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { computeElapsedSeconds, formatMmSs } from './GameTimerBadge';
import { soundEffects } from '../utils/soundEffects';

interface RoundInfoButtonProps {
  dark?: boolean;
}

export const RoundInfoButton: React.FC<RoundInfoButtonProps> = ({ dark = false }) => {
  const currentGame = useGameStore((state) => state.currentGame);

  const [isOpen, setIsOpen] = useState(false);
  const [roundElapsed, setRoundElapsed] = useState(0);
  const [muted, setMuted] = useState(soundEffects.isMuted());

  useEffect(() => {
    return soundEffects.subscribeMute((nextMuted) => setMuted(nextMuted));
  }, []);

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
  const allowPlayers = currentGame.allow_players ?? true;
  const allowViewers = currentGame.allow_viewers ?? true;

  const handleToggleSound = () => {
    const next = soundEffects.toggleMute();
    if (!next) {
      soundEffects.playRoundSaved();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center border transition cursor-pointer shrink-0 ${
          isPaused
            ? 'bg-amber-500 text-slate-950 border-amber-300 animate-pulse'
            : dark
            ? 'bg-slate-800/90 border-slate-700/80 text-purple-300 hover:bg-slate-700'
            : 'bg-white border-purple-200/80 text-purple-800 hover:bg-purple-50 shadow-xs'
        }`}
        title="Room & Round Info"
        aria-label="Room & Round Info"
      >
        i
      </button>

      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 bg-slate-950/75 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-[28px] p-5 shadow-2xl border border-purple-100 text-[#1E1B4B] space-y-3.5 text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-500/25">
                    <Info className="w-4 h-4 stroke-[2.4]" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-[#1E1B4B]">Room &amp; Round Info</h3>
                    <p className="text-[11px] text-slate-500 font-semibold">Live match rules &amp; status</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Current Round Timer */}
              <div className="p-3 rounded-2xl bg-purple-50/70 border border-purple-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span>Round {currentRoundNumber} Timer</span>
                </span>
                <span className="text-sm font-black tabular-nums text-emerald-600">
                  {formatMmSs(roundElapsed)}
                </span>
              </div>

              {/* Player & Audience Entry Status */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-600 flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4 text-indigo-600" />
                    <span>Player Entry</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                      allowPlayers ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {allowPlayers ? 'Allowed' : 'Closed'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-600 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-purple-600" />
                    <span>Audience Entry</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                      allowViewers ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {allowViewers ? 'Allowed' : 'Closed'}
                  </span>
                </div>
              </div>

              {/* Penalty & Multiplier Rules */}
              {(isPlayerMode || currentGame.penalty_config?.is_proposed) && (
                <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-600 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-500" />
                      <span>Penalty</span>
                    </span>
                    <span className="font-black text-rose-600">{penaltyPts} pts</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-600">Repeat Multiplier</span>
                    <span className="font-black text-[#1E1B4B]">
                      {mult <= 1 ? 'No Increase (1x)' : `${mult}x`}
                    </span>
                  </div>
                </div>
              )}

              {/* Sound FX Toggle */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-[#1E1B4B]">Sound Effects</div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      {muted ? 'Muted' : 'Enabled'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out shrink-0 ${
                    !muted ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                      !muted ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-500/20 transition cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
