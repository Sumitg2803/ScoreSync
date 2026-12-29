import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle, RotateCcw, Send, HeartHandshake, Flag } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { soundEffects } from '../utils/soundEffects';

export const PlayerScoreDrawer: React.FC = () => {
  const currentGame = useGameStore((state) => state.currentGame);
  const currentPlayerId = useGameStore((state) => state.currentPlayerId);
  const isHost = useGameStore((state) => state.isHost);
  const isSpectator = useGameStore((state) => state.isSpectator);
  const submitPlayerScore = useGameStore((state) => state.submitPlayerScore);
  const revokePlayerScore = useGameStore((state) => state.revokePlayerScore);
  const fetchMyCheatStatus = useGameStore((state) => state.fetchMyCheatStatus);
  const challengeHostLive = useGameStore((state) => state.challengeHostLive);

  const [scoreInput, setScoreInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const rang15Ref = useRef(false);
  const rang5Ref = useRef(false);
  const [cheatInfo, setCheatInfo] = useState<{
    is_flagged: boolean;
    next_penalty: number;
    base_penalty: number;
    multiplier: number;
    scoring_rule: string;
  } | null>(null);

  const entry = currentGame?.active_round_entry;
  const isOpen = Boolean(
    entry &&
      currentGame?.score_entry_mode === 'player' &&
      !isHost &&
      !isSpectator &&
      currentPlayerId
  );

  const mySub = currentPlayerId && entry?.submissions ? entry.submissions[currentPlayerId] : undefined;
  const status = mySub?.status; // 'pending' | 'approved' | 'declined' | 'revoked'

  useEffect(() => {
    if (isOpen) {
      fetchMyCheatStatus()
        .then((res) => setCheatInfo(res))
        .catch(() => {});
      setError('');
    } else {
      setScoreInput('');
    }
  }, [isOpen, entry?.round_number, status, fetchMyCheatStatus]);

  useEffect(() => {
    rang15Ref.current = false;
    rang5Ref.current = false;
    if (!entry?.expires_at) return;
    const expMs = new Date(entry.expires_at).getTime();
    const tick = () => {
      const left = Math.max(0, Math.ceil((expMs - Date.now()) / 1000));
      setSecondsLeft(left);
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [entry?.expires_at]);

  useEffect(() => {
    if (!isOpen || status === 'pending' || status === 'approved' || secondsLeft <= 0) return;
    if (secondsLeft <= 15 && secondsLeft > 5 && !rang15Ref.current) {
      rang15Ref.current = true;
      soundEffects.playTimerBell(false);
    } else if (secondsLeft <= 5 && !rang5Ref.current) {
      rang15Ref.current = true;
      rang5Ref.current = true;
      soundEffects.playTimerBell(true);
    }
  }, [secondsLeft, isOpen, status]);

  if (!isOpen || !entry) return null;

  const basePenalty = currentGame?.penalty_config?.proposed_penalty ?? 0;
  const isHighest = (currentGame?.scoringRule || currentGame?.scoring_rule) === 'highest_wins';
  const isTimedOut = secondsLeft <= 0 && (!status || status === 'revoked');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(scoreInput);
    if (Number.isNaN(num)) {
      setError('Please enter a valid number.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await submitPlayerScore(num);
    } catch (err: any) {
      setError(err.message || 'Failed to submit score.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevoke = async () => {
    setIsSubmitting(true);
    try {
      await revokePlayerScore();
    } catch (err: any) {
      setError(err.message || 'Failed to revoke score.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 flex items-end justify-center pointer-events-none">
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          className="w-full max-w-[420px] bg-white rounded-t-[32px] p-6 pb-8 shadow-2xl border-t-4 border-[#7016E6] pointer-events-auto"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

          {/* Header & Countdown */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-lg font-black text-[#1E1B4B]">
                Enter Your Score • Round {entry.round_number}
              </h3>
              <p className="text-xs text-slate-500 font-semibold">
                {status === 'approved'
                  ? 'Score approved by Host!'
                  : status === 'pending'
                  ? 'Submitted for Host evaluation'
                  : status === 'declined'
                  ? 'Score declined — re-enter honestly'
                  : 'Submit your score before time runs out'}
              </p>
            </div>

            {status !== 'pending' && status !== 'approved' && (
              <div
                className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 tabular-nums border ${
                  secondsLeft <= 15
                    ? `bg-rose-100 text-rose-700 border-rose-300 ${secondsLeft <= 5 ? 'animate-pulse' : ''}`
                    : 'bg-purple-100 text-purple-900 border-purple-200'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{secondsLeft}s</span>
              </div>
            )}
          </div>

          {/* Warning Banner */}
          {cheatInfo?.is_flagged ? (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-semibold flex items-start gap-2.5 mb-4">
              <HeartHandshake className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>
                ScoreSync cares for you! 🤗 Do not cheat this time, otherwise you will face{' '}
                {isHighest ? 'a decrease' : 'an increase'} of{' '}
                <strong>{cheatInfo.next_penalty}</strong> points ({cheatInfo.multiplier}x penalty)!
              </span>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold flex items-start gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Do not cheat — if your score is found cheated &amp; declined, a penalty of{' '}
                <strong>{basePenalty}</strong> points will be applied.
              </span>
            </div>
          )}

          {/* Watchdog: Host's Live Score + Challenge Flag */}
          {(() => {
            const hostId = currentGame?.hostId || currentGame?.host_id || '';
            const hostSub = entry.submissions?.[hostId];
            if (!hostSub) return null;
            const challenges = entry.host_challenges || [];
            const needed = (currentGame?.players?.length || 2) <= 2 ? 1 : 2;
            const alreadyFlagged = currentPlayerId ? challenges.includes(currentPlayerId) : false;

            return (
              <div className="mb-3 px-3 py-2 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#1E1B4B]">
                  Host entered: <strong>{hostSub.raw_score}</strong>
                  {hostSub.status === 'declined' && (
                    <span className="text-rose-600 ml-1">(Penalized!)</span>
                  )}
                </span>
                {hostSub.status === 'approved' && (
                  <button
                    type="button"
                    disabled={alreadyFlagged || isSubmitting}
                    onClick={async () => {
                      setIsSubmitting(true);
                      try {
                        await challengeHostLive();
                      } finally {
                        setIsSubmitting(false);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 transition ${
                      alreadyFlagged
                        ? 'bg-rose-100 text-rose-700 cursor-default'
                        : 'bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 cursor-pointer'
                    }`}
                    title="Challenge Host's score if suspicious"
                  >
                    <Flag className="w-3 h-3" />
                    <span>
                      {alreadyFlagged ? `Flagged (${challenges.length}/${needed})` : `Challenge (${challenges.length}/${needed})`}
                    </span>
                  </button>
                )}
              </div>
            );
          })()}

          {/* View 1: Pending Evaluation (Dimmed Score + Revoke) */}
          {status === 'pending' && mySub && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-100/80 border border-slate-200 text-center opacity-70">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Evaluation is going on...
                </span>
                <div className="text-4xl font-black text-slate-700 mt-1">{mySub.raw_score}</div>
                {mySub.penalty_applied > 0 && (
                  <p className="text-[11px] font-bold text-rose-600 mt-1">
                    Includes {isHighest ? '-' : '+'}{mySub.penalty_applied} penalty → Final: {mySub.final_score}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleRevoke}
                className="w-full py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Revoke &amp; Change Score</span>
              </button>
            </div>
          )}

          {/* View 2: Approved */}
          {status === 'approved' && mySub && (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-700">
                ✅ Score Approved ({mySub.final_score} pts)
              </span>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                Waiting for Host to complete evaluation for all players...
              </p>
            </div>
          )}

          {/* View 3: Timed Out */}
          {isTimedOut && (
            <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-center">
              <p className="text-sm font-black text-rose-800">Time&apos;s Up! ⏰</p>
              <p className="text-xs text-rose-700 font-semibold mt-1">
                Score entry has transferred to the Host. Waiting for Host to enter your score...
              </p>
            </div>
          )}

          {/* View 4: Score Input Form (Initial, Revoked, or Re-entering after Declined) */}
          {!isTimedOut && status !== 'pending' && status !== 'approved' && (
            <form onSubmit={handleSubmit} className="space-y-3">
              {status === 'declined' && (
                <div className="p-2.5 rounded-xl bg-rose-100 text-rose-800 text-xs font-bold text-center">
                  Your previous score was declined! Re-enter your real score (round penalty will be applied).
                </div>
              )}

              <input
                type="number"
                step="0.5"
                autoFocus
                value={scoreInput}
                onChange={(e) => {
                  setScoreInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your round score..."
                className="w-full text-center text-2xl font-black bg-purple-50/60 border-2 border-purple-200 rounded-2xl py-3.5 text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-500"
              />

              {error && <p className="text-xs text-rose-600 font-bold text-center">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting || scoreInput.trim() === ''}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-sm shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting...' : 'Submit Score'}</span>
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
