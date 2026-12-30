import React, { useState } from 'react';
import { Scale, Check, X, Gavel } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export const EditDisputeOverlay: React.FC = () => {
  const currentGame = useGameStore((state) => state.currentGame);
  const currentPlayerId = useGameStore((state) => state.currentPlayerId);
  const isHost = useGameStore((state) => state.isHost);
  const isSpectator = useGameStore((state) => state.isSpectator);
  const respondEditDispute = useGameStore((state) => state.respondEditDispute);
  const voteEditDispute = useGameStore((state) => state.voteEditDispute);
  const finalizeEditDispute = useGameStore((state) => state.finalizeEditDispute);

  const [isBusy, setIsBusy] = useState(false);

  const dispute = currentGame?.pending_edit_dispute;
  if (!dispute || !currentGame) return null;
  if (!isSpectator && !currentPlayerId) return null;
  if (isSpectator && dispute.status !== 'awaiting_room_vote') return null;

  const hostId = currentGame.hostId || currentGame.host_id || '';
  const hostPlayer = currentGame.players.find((p) => p.id === hostId);
  const hostName = hostPlayer?.name || 'Host';

  const isTargetPlayer = currentPlayerId === dispute.target_player_id;
  const isHostUser = isHost || currentPlayerId === hostId;

  // 1. Target Player Approval Request Popup
  if (isTargetPlayer && dispute.status === 'awaiting_player') {
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-purple-100 space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#1E1B4B]">
              Score Edit Approval (Round {dispute.round_number})
            </h3>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              Host wants to update your Round {dispute.round_number} score:
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-purple-50 border border-purple-100">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Old</span>
              <span className="text-xl font-black text-slate-600">{dispute.old_score}</span>
            </div>
            <span className="text-purple-400 font-black">→</span>
            <div>
              <span className="text-[10px] font-bold text-purple-600 uppercase block">Edited</span>
              <span className="text-2xl font-black text-[#1E1B4B]">{dispute.new_score}</span>
            </div>
          </div>

          <p className="text-[11px] text-amber-700 font-semibold">
            Note: Declining an accurate edit will automatically move to a room vote with penalty!
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              disabled={isBusy}
              onClick={async () => {
                setIsBusy(true);
                try {
                  await respondEditDispute('decline');
                } finally {
                  setIsBusy(false);
                }
              }}
              className="py-3 rounded-xl bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-rose-200 transition"
            >
              <X className="w-4 h-4" />
              <span>Decline</span>
            </button>

            <button
              disabled={isBusy}
              onClick={async () => {
                setIsBusy(true);
                try {
                  await respondEditDispute('approve');
                } finally {
                  setIsBusy(false);
                }
              }}
              className="py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-500 transition shadow-md shadow-emerald-600/20"
            >
              <Check className="w-4 h-4" />
              <span>Approve</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Room Vote Active: Live Results for Host & Target Player + Voting for Other Players
  if (dispute.status === 'awaiting_room_vote') {
    const votes = dispute.votes || {};
    const eligiblePlayers = currentGame.players.filter(
      (p) => p.id !== hostId && p.id !== dispute.target_player_id
    );
    const eligibleIds = new Set(eligiblePlayers.map((p) => p.id));
    const eligibleCount = eligiblePlayers.length;

    let hostVotes = 0;
    let playerVotes = 0;
    let votedCount = 0;
    Object.entries(votes).forEach(([pid, choice]) => {
      if (!eligibleIds.has(pid)) return;
      votedCount += 1;
      if (choice === 'host') hostVotes += 1;
      else if (choice === 'player') playerVotes += 1;
    });

    const everyoneVoted = eligibleCount > 0 && votedCount >= eligibleCount;
    const requiredVotes = Math.ceil(eligibleCount * 0.7);
    const canFinalize = eligibleCount === 0 || votedCount * 10 >= eligibleCount * 7;

    const hostBoxClass =
      hostVotes > playerVotes
        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
        : hostVotes < playerVotes
        ? 'bg-rose-50 border-rose-500 text-rose-800'
        : 'bg-slate-50 border-slate-200 text-slate-700';

    const playerBoxClass =
      playerVotes > hostVotes
        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
        : playerVotes < hostVotes
        ? 'bg-rose-50 border-rose-500 text-rose-800'
        : 'bg-slate-50 border-slate-200 text-slate-700';

    const myVote = currentPlayerId ? votes[currentPlayerId] : undefined;
    const showLiveScoreboardOnly = isHostUser || isTargetPlayer || isSpectator;

    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-purple-100 space-y-4 text-center">
          {everyoneVoted && (
            <span className="absolute top-3 right-4 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              Everyone voted
            </span>
          )}

          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto">
            <Gavel className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-lg font-black text-[#1E1B4B]">Room Dispute Vote</h3>
            <p className="text-xs text-slate-600 font-semibold mt-1">
              {hostName} edited <strong>{dispute.target_player_name}&apos;s</strong> Round{' '}
              {dispute.round_number} score from <strong>{dispute.old_score}</strong> to{' '}
              <strong>{dispute.new_score}</strong>.
            </p>
          </div>

          {showLiveScoreboardOnly ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className={`p-3.5 rounded-2xl border-2 transition-colors duration-150 ${hostBoxClass}`}>
                  <span className="text-[11px] font-bold block truncate">
                    With {hostName} (Host)
                  </span>
                  <span className="text-2xl font-black mt-1 block">{hostVotes}</span>
                </div>

                <div className={`p-3.5 rounded-2xl border-2 transition-colors duration-150 ${playerBoxClass}`}>
                  <span className="text-[11px] font-bold block truncate">
                    With {dispute.target_player_name}
                  </span>
                  <span className="text-2xl font-black mt-1 block">{playerVotes}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 font-semibold">
                {votedCount} of {eligibleCount} eligible players voted
                {isHostUser && !canFinalize && eligibleCount > 0
                  ? ` (need ${requiredVotes} / 70% for Done)`
                  : ''}
              </p>

              {isHostUser ? (
                <button
                  type="button"
                  disabled={!canFinalize || isBusy}
                  onClick={async () => {
                    setIsBusy(true);
                    try {
                      await finalizeEditDispute();
                    } finally {
                      setIsBusy(false);
                    }
                  }}
                  className={`w-full py-3 rounded-xl font-black text-xs transition ${
                    canFinalize
                      ? 'bg-gradient-to-r from-[#4A10A8] to-[#8625FF] text-white cursor-pointer shadow-md hover:opacity-95'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isBusy ? 'Applying Decision...' : 'Done — Apply Majority Decision'}
                </button>
              ) : (
                <p className="text-[11px] text-purple-700 font-bold">
                  {isSpectator
                    ? '👀 Watching live room vote — waiting for Host to press Done...'
                    : 'Waiting for Host to press Done...'}
                </p>
              )}
            </div>
          ) : myVote ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-purple-50 text-purple-800 text-xs font-bold">
                Vote recorded ({myVote === 'host' ? `With ${hostName} (Host)` : `With ${dispute.target_player_name}`}). Waiting for Host to finalize...
              </div>
              <p className="text-[11px] text-slate-500 font-semibold">
                {votedCount} of {eligibleCount} eligible players voted
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                disabled={isBusy}
                onClick={async () => {
                  setIsBusy(true);
                  try {
                    await voteEditDispute('player');
                  } finally {
                    setIsBusy(false);
                  }
                }}
                className="py-3 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition"
              >
                With {dispute.target_player_name}
              </button>

              <button
                disabled={isBusy}
                onClick={async () => {
                  setIsBusy(true);
                  try {
                    await voteEditDispute('host');
                  } finally {
                    setIsBusy(false);
                  }
                }}
                className="py-3 px-2 rounded-xl bg-gradient-to-r from-[#4A10A8] to-[#8625FF] text-white font-bold text-xs cursor-pointer shadow-md"
              >
                With {hostName} (Host)
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};
