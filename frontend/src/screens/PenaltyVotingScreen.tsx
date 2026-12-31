import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MobileContainer } from '../components/MobileContainer';
import { useGameStore } from '../store/useGameStore';
import { ToastContainer } from '../components/ToastContainer';
import { ConnectionSignalBadge } from '../components/ConnectionSignalBadge';
import { ShieldAlert, Play, Lock, RotateCcw, Check, X, ArrowLeft } from 'lucide-react';

type PenaltyPreset = '0' | '2' | '5' | '10' | 'custom' | null;
type MultPreset = '1' | '2' | '3' | '4' | 'custom' | null;

export const PenaltyVotingScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const currentGame = useGameStore((state) => state.currentGame);
  const isHost = useGameStore((state) => state.isHost);
  const currentPlayerId = useGameStore((state) => state.currentPlayerId);
  const toasts = useGameStore((state) => state.toasts);
  const connectWebSocket = useGameStore((state) => state.connectWebSocket);
  const fetchGame = useGameStore((state) => state.fetchGame);
  const proposePenalty = useGameStore((state) => state.proposePenalty);
  const revokePenaltyProposal = useGameStore((state) => state.revokePenaltyProposal);
  const votePenalty = useGameStore((state) => state.votePenalty);
  const startGame = useGameStore((state) => state.startGame);

  const gameId = id || currentGame?.id || '';

  const [penaltyChoice, setPenaltyChoice] = useState<PenaltyPreset>(null);
  const [customPenalty, setCustomPenalty] = useState<string>('');
  const [multChoice, setMultChoice] = useState<MultPreset>(null);
  const [customMult, setCustomMult] = useState<string>('');
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (gameId) {
      connectWebSocket(gameId);
      fetchGame(gameId);
    }
  }, [gameId, connectWebSocket, fetchGame]);

  useEffect(() => {
    if (currentGame && currentGame.status === 'in_progress') {
      if (isHost) {
        navigate(`/host-dashboard/${gameId}`, { replace: true });
      } else {
        navigate(`/leaderboard/${gameId}`, { replace: true });
      }
    }
  }, [currentGame?.status, isHost, gameId, navigate]);

  const cfg = currentGame?.penalty_config;
  const isProposed = Boolean(cfg?.is_proposed);
  const votes = cfg?.votes || {};
  const totalPlayers = Math.max(1, currentGame?.players?.length || 1);
  const totalVoted = (currentGame?.players || []).filter((p) => p.id in votes).length;
  const allPlayersVoted = totalVoted >= (currentGame?.players?.length || 1);
  const yesVotes = Object.values(votes).filter(Boolean).length;
  const isMajorityPassed = isProposed && allPlayersVoted && yesVotes > totalPlayers / 2;

  const resolvedPenalty =
    penaltyChoice === 'custom'
      ? customPenalty.trim() === ''
        ? NaN
        : parseFloat(customPenalty)
      : penaltyChoice !== null
      ? parseFloat(penaltyChoice)
      : NaN;

  const resolvedMult =
    multChoice === 'custom'
      ? customMult.trim() === ''
        ? NaN
        : parseFloat(customMult)
      : multChoice !== null
      ? parseFloat(multChoice)
      : NaN;

  const canPropose =
    !isProposed &&
    !Number.isNaN(resolvedPenalty) &&
    resolvedPenalty >= 0 &&
    !Number.isNaN(resolvedMult) &&
    resolvedMult >= 1;

  const handlePropose = async () => {
    if (!canPropose) return;
    setIsBusy(true);
    try {
      await proposePenalty(resolvedPenalty, resolvedMult);
    } finally {
      setIsBusy(false);
    }
  };

  const handleRevoke = async () => {
    setIsBusy(true);
    try {
      await revokePenaltyProposal();
    } finally {
      setIsBusy(false);
    }
  };

  const handleStart = async () => {
    if (!isMajorityPassed) return;
    setIsBusy(true);
    try {
      await startGame();
    } finally {
      setIsBusy(false);
    }
  };

  const myVote = currentPlayerId ? votes[currentPlayerId] : undefined;

  return (
    <MobileContainer>
      <ToastContainer toasts={toasts} />
      <div className="flex-1 flex flex-col justify-between p-6 pt-8 pb-8">
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(`/lobby/${gameId}`)}
              className="p-2 -ml-2 rounded-xl text-slate-700 hover:bg-white/60 transition cursor-pointer"
              title="Back to Room Lobby"
            >
              <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
            </button>
            <div className="flex items-center gap-2">
              <ConnectionSignalBadge />
              <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-purple-100 text-purple-800">
                Fair-Play Setup
              </span>
            </div>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-2.5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-[#1E1B4B]">
              {currentGame?.name || 'Penalty & Cheat Multiplier Vote'}
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {isHost
                ? 'Penalty & Multiplier Vote — choose both rules and tap Propose.'
                : 'Penalty & Multiplier Vote — agree on fair-play rules before starting.'}
            </p>
          </div>

          {/* HOST CONTROLS: Select both values, Propose to lock & open vote, Revoke to edit */}
          {isHost && (
            <div className="bg-white rounded-3xl p-4 border border-purple-100 shadow-sm space-y-4">
              {/* 1. Penalty Points */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black uppercase tracking-wider text-rose-700">
                    1. Penalty Points
                  </label>
                  {isProposed && (
                    <span className="text-[10px] font-bold text-amber-700 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {(['0', '2', '5', '10', 'custom'] as PenaltyPreset[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={isProposed}
                      onClick={() => setPenaltyChoice(opt)}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        penaltyChoice === opt
                          ? 'bg-purple-700 text-white border-purple-700'
                          : 'bg-purple-50 text-purple-900 border-purple-200'
                      } ${isProposed ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      {opt === 'custom' ? 'Custom' : opt}
                    </button>
                  ))}
                </div>

                {/* Custom input ONLY visible when Custom is selected */}
                {penaltyChoice === 'custom' && (
                  <input
                    type="number"
                    min={0}
                    step="1"
                    disabled={isProposed}
                    value={customPenalty}
                    onChange={(e) => setCustomPenalty(e.target.value)}
                    placeholder="Enter custom penalty points (e.g. 8)"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E1B4B] disabled:opacity-55"
                  />
                )}
              </div>

              {/* 2. Repeat-Cheat Multiplier */}
              <div className="space-y-2 pt-2 border-t border-purple-50">
                <label className="text-[11px] font-black uppercase tracking-wider text-purple-900 block">
                  2. Repeat-Cheat Multiplier
                </label>

                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { id: '1', label: '1x' },
                    { id: '2', label: 'x2' },
                    { id: '3', label: 'x3' },
                    { id: '4', label: 'x4' },
                    { id: 'custom', label: 'Custom' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isProposed}
                      onClick={() => setMultChoice(opt.id as MultPreset)}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        multChoice === opt.id
                          ? 'bg-purple-700 text-white border-purple-700'
                          : 'bg-purple-50 text-purple-900 border-purple-200'
                      } ${isProposed ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Custom input ONLY visible when Custom is selected */}
                {multChoice === 'custom' && (
                  <input
                    type="number"
                    min={1}
                    step="0.5"
                    disabled={isProposed}
                    value={customMult}
                    onChange={(e) => setCustomMult(e.target.value)}
                    placeholder="Enter custom multiplier (min 1)"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E1B4B] disabled:opacity-55"
                  />
                )}
              </div>

              {/* Propose / Revoke CTA */}
              {!isProposed ? (
                <button
                  type="button"
                  disabled={!canPropose || isBusy}
                  onClick={handlePropose}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4A10A8] to-[#8625FF] text-white font-black text-xs shadow-md shadow-purple-600/25 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition"
                >
                  {isBusy ? 'Proposing...' : 'Propose Both Rules & Start Vote'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleRevoke}
                  className="w-full py-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isBusy ? 'Revoking...' : 'Revoke Proposal to Edit'}</span>
                </button>
              )}
            </div>
          )}

          {/* COMBINED VOTING BOX (Visible to all; voting ONLY active when Host has proposed) */}
          <div className="bg-white rounded-3xl p-4 border border-purple-100 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-purple-900">
                Room Vote (&gt;50% Required)
              </span>
              {isProposed && (
                <span
                  className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                    isMajorityPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {yesVotes}/{totalPlayers} Agreed
                </span>
              )}
            </div>

            {!isProposed ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <p className="text-xs font-bold text-slate-600">
                  {isHost
                    ? 'Select both Penalty & Multiplier above and tap Propose to open voting.'
                    : 'Waiting for Host to propose Penalty & Multiplier rules...'}
                </p>
                <p className="text-[11px] text-slate-400 font-medium">
                  Voting is paused until both values are proposed.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-purple-50 border border-purple-100 text-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Penalty</span>
                    <span className="text-lg font-black text-rose-700">{cfg?.proposed_penalty ?? 0} pts</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Repeat Cheat</span>
                    <span className="text-lg font-black text-purple-900">
                      {(cfg?.proposed_multiplier ?? 1) <= 1 ? 'No Inc (1x)' : `${cfg?.proposed_multiplier}x`}
                    </span>
                  </div>
                </div>

                {currentPlayerId && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => votePenalty(true)}
                      className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                        myVote === true
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>Agree</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => votePenalty(false)}
                      className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                        myVote === false
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <X className="w-4 h-4" />
                      <span>Disagree</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Start Game CTA (Host Only, on this Voting Screen) */}
        <div className="pt-4">
          {isHost ? (
            <button
              type="button"
              disabled={!isMajorityPassed || isBusy}
              onClick={handleStart}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-base shadow-lg shadow-purple-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>
                {isMajorityPassed
                  ? 'Start Scoring'
                  : isProposed && !allPlayersVoted
                  ? `Waiting for Everyone to Vote (${totalVoted}/${totalPlayers})...`
                  : isProposed
                  ? 'Waiting for >50% Majority Vote...'
                  : 'Propose Rules to Enable Start'}
              </span>
              <Play className="w-4 h-4 fill-white ml-1" />
            </button>
          ) : (
            <div className="w-full py-3.5 px-4 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-center justify-center gap-2 text-indigo-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>Waiting for majority vote &amp; Host to start...</span>
            </div>
          )}
        </div>
      </div>
    </MobileContainer>
  );
};
