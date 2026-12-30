import React, { useEffect, useState, useRef } from 'react';
import { Check, X, Clock, RotateCcw, Sparkles, AlertTriangle, Send, Bell } from 'lucide-react';
import type { GameState } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { soundEffects } from '../utils/soundEffects';

interface PlayerRoundEvaluationPanelProps {
  game: GameState;
}

export const PlayerRoundEvaluationPanel: React.FC<PlayerRoundEvaluationPanelProps> = ({ game }) => {
  const submitPlayerScore = useGameStore((state) => state.submitPlayerScore);
  const revokePlayerScore = useGameStore((state) => state.revokePlayerScore);
  const reviewPlayerScore = useGameStore((state) => state.reviewPlayerScore);
  const hostFillTimeoutScore = useGameStore((state) => state.hostFillTimeoutScore);
  const finalizePlayerRound = useGameStore((state) => state.finalizePlayerRound);
  const cancelRoundEntry = useGameStore((state) => state.cancelRoundEntry);
  const nudgePlayer = useGameStore((state) => state.nudgePlayer);

  const [hostScoreInput, setHostScoreInput] = useState('');
  const [timeoutInputs, setTimeoutInputs] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [nudgedId, setNudgedId] = useState<string | null>(null);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const rang15Ref = useRef(false);
  const rang5Ref = useRef(false);

  const entry = game.active_round_entry;
  const hostId = game.hostId || game.host_id;

  useEffect(() => {
    rang15Ref.current = false;
    rang5Ref.current = false;
    if (!entry?.expires_at) return;
    const expMs = new Date(entry.expires_at).getTime();
    const tick = () => {
      setSecondsLeft(Math.max(0, Math.ceil((expMs - Date.now()) / 1000)));
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [entry?.expires_at]);

  useEffect(() => {
    if (!entry || secondsLeft <= 0) return;
    if (secondsLeft <= 15 && secondsLeft > 5 && !rang15Ref.current) {
      rang15Ref.current = true;
      soundEffects.playTimerBell(false);
    } else if (secondsLeft <= 5 && !rang5Ref.current) {
      rang15Ref.current = true;
      rang5Ref.current = true;
      soundEffects.playTimerBell(true);
    }
  }, [secondsLeft, entry]);

  if (!entry) return null;

  const submissions = entry.submissions || {};
  const isTimedOut = secondsLeft <= 0;
  const allApproved = game.players.every((p) => submissions[p.id]?.status === 'approved');
  const hostSub = submissions[hostId];

  const handleHostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(hostScoreInput);
    if (Number.isNaN(val)) return;
    setBusyId(hostId);
    try {
      await submitPlayerScore(val);
      setHostScoreInput('');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mt-4 p-4 rounded-3xl bg-[#1A103D] border border-purple-500/40 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black text-white">
            Round {entry.round_number} Evaluation
          </h3>
          <p className="text-[11px] text-purple-300 font-semibold">
            Approve every player&apos;s score to finish Round {entry.round_number}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 tabular-nums ${
              isTimedOut
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : secondsLeft <= 15
                ? `bg-rose-500/25 text-rose-300 border border-rose-500/50 ${secondsLeft <= 5 ? 'animate-pulse' : ''}`
                : 'bg-purple-900/60 text-purple-200 border border-purple-700/50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{isTimedOut ? "Time's Up" : `${secondsLeft}s`}</span>
          </div>

          <button
            type="button"
            disabled={isFinalizing}
            onClick={async () => {
              setIsFinalizing(true);
              try {
                await cancelRoundEntry();
              } finally {
                setIsFinalizing(false);
              }
            }}
            className="p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-300 transition cursor-pointer disabled:opacity-50"
            title="Cancel Round Entry (opened by mistake)"
            aria-label="Cancel Round Entry"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Host's Own Score (Auto-Approved + Revoke) */}
      <div className="p-3 rounded-2xl bg-[#13082B] border border-purple-800/50 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-purple-200">Your Score (Host • Auto-Approved)</span>
          {hostSub?.status === 'approved' && (
            <span className="text-xs font-black text-emerald-400">
              {hostSub.final_score} pts ✓
            </span>
          )}
        </div>

        {hostSub?.status === 'approved' ? (
          <button
            type="button"
            disabled={busyId === hostId}
            onClick={async () => {
              setBusyId(hostId);
              try {
                await revokePlayerScore();
              } finally {
                setBusyId(null);
              }
            }}
            className="w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Revoke My Score</span>
          </button>
        ) : (
          <form onSubmit={handleHostSubmit} className="flex items-center gap-2">
            <input
              type="number"
              step="0.5"
              value={hostScoreInput}
              onChange={(e) => setHostScoreInput(e.target.value)}
              placeholder="Enter your score..."
              className="flex-1 bg-[#1D1142] border border-purple-700/50 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={busyId === hostId || hostScoreInput.trim() === ''}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </form>
        )}
      </div>

      {/* Other Players' Submissions */}
      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-0.5">
        {game.players
          .filter((p) => p.id !== hostId)
          .map((p) => {
            const sub = submissions[p.id];
            const st = sub?.status;

            return (
              <div
                key={p.id}
                className="p-3 rounded-2xl bg-[#13082B] border border-purple-900/60 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-white block">{p.name}</span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {st === 'approved'
                        ? `✅ Approved: ${sub.final_score} pts`
                        : st === 'pending'
                        ? `Entered: ${sub.raw_score}${sub.penalty_applied > 0 ? ` (after penalty: ${sub.final_score})` : ''}`
                        : st === 'declined'
                        ? '⚠️ Declined — player re-entering with penalty'
                        : st === 'revoked'
                        ? '↩️ Player revoked score — re-entering...'
                        : isTimedOut
                        ? '⏰ Timed out — enter score below'
                        : '⏳ Waiting for player...'}
                    </span>
                  </div>

                  {(!st || st === 'revoked') && !isTimedOut && (
                    <button
                      type="button"
                      disabled={nudgedId === p.id}
                      onClick={async () => {
                        setNudgedId(p.id);
                        try {
                          await nudgePlayer(p.id);
                        } finally {
                          setTimeout(() => setNudgedId((cur) => (cur === p.id ? null : cur)), 2000);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-300 text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0 transition"
                      title="Nudge slow player"
                    >
                      <Bell className="w-3 h-3" />
                      <span>{nudgedId === p.id ? 'Nudged!' : 'Nudge'}</span>
                    </button>
                  )}

                  {st === 'pending' && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={async () => {
                          setBusyId(p.id);
                          try {
                            await reviewPlayerScore(p.id, 'approve');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600/25 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/40 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={async () => {
                          setBusyId(p.id);
                          try {
                            await reviewPlayerScore(p.id, 'decline');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-600/25 border border-rose-500/40 text-rose-300 hover:bg-rose-600/40 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Host Timeout Entry Controls when timer == 0 and player hasn't submitted/approved */}
                {isTimedOut && (!st || st === 'revoked') && (
                  <div className="pt-1 border-t border-purple-900/50 space-y-2">
                    <input
                      type="number"
                      step="0.5"
                      value={timeoutInputs[p.id] ?? ''}
                      onChange={(e) =>
                        setTimeoutInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder={`Enter ${p.name}'s score...`}
                      className="w-full bg-[#1D1142] border border-purple-700/50 rounded-xl px-3 py-1.5 text-xs text-white font-bold"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyId === p.id || !(timeoutInputs[p.id] ?? '').trim()}
                        onClick={async () => {
                          const val = parseFloat(timeoutInputs[p.id]);
                          if (Number.isNaN(val)) return;
                          setBusyId(p.id);
                          try {
                            await hostFillTimeoutScore(p.id, val, false);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="py-1.5 px-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        Save (No Penalty)
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id || !(timeoutInputs[p.id] ?? '').trim()}
                        onClick={async () => {
                          const val = parseFloat(timeoutInputs[p.id]);
                          if (Number.isNaN(val)) return;
                          setBusyId(p.id);
                          try {
                            await hostFillTimeoutScore(p.id, val, true);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="py-1.5 px-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>Hit with Penalty</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Done Button (Disabled until ALL players are approved) */}
      <button
        type="button"
        disabled={!allApproved || isFinalizing}
        onClick={async () => {
          setIsFinalizing(true);
          try {
            await finalizePlayerRound();
          } catch (err: any) {
            alert(err.message || 'Could not finalize round');
          } finally {
            setIsFinalizing(false);
          }
        }}
        className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        <Sparkles className="w-4 h-4" />
        <span>
          {isFinalizing
            ? 'Finalizing...'
            : allApproved
            ? `Done • Complete Round ${entry.round_number}`
            : 'Waiting for All Approvals...'}
        </span>
      </button>
    </div>
  );
};
