import React, { useState } from 'react';
import { Flag, Gavel } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export const HostChallengeOverlay: React.FC = () => {
  const currentGame = useGameStore((state) => state.currentGame);
  const currentPlayerId = useGameStore((state) => state.currentPlayerId);
  const isHost = useGameStore((state) => state.isHost);
  const isSpectator = useGameStore((state) => state.isSpectator);
  const voteHostChallenge = useGameStore((state) => state.voteHostChallenge);
  const finalizeHostChallenge = useGameStore((state) => state.finalizeHostChallenge);

  const [isBusy, setIsBusy] = useState(false);

  const challenge = currentGame?.pending_host_challenge;
  if (!challenge || !currentGame) return null;
  if (!isSpectator && !currentPlayerId) return null;

  const hostId = currentGame.hostId || currentGame.host_id || '';
  const hostPlayer = currentGame.players.find((p) => p.id === hostId);
  const hostName = hostPlayer?.name || 'Host';
  const isHostUser = isHost || currentPlayerId === hostId;

  const eligiblePlayers = currentGame.players.filter((p) => p.id !== hostId);
  const eligibleIds = new Set(eligiblePlayers.map((p) => p.id));
  const eligibleCount = eligiblePlayers.length;

  const votes = challenge.votes || {};
  let hostVotes = 0;
  let challengerVotes = 0;
  let votedCount = 0;
  Object.entries(votes).forEach(([pid, choice]) => {
    if (!eligibleIds.has(pid)) return;
    votedCount += 1;
    if (choice === 'host') hostVotes += 1;
    else if (choice === 'challengers') challengerVotes += 1;
  });

  const everyoneVoted = eligibleCount > 0 && votedCount >= eligibleCount;
  const requiredVotes = Math.ceil(eligibleCount * 0.7);
  const canFinalize = eligibleCount === 0 || votedCount * 10 >= eligibleCount * 7;

  const hostBoxClass =
    hostVotes > challengerVotes
      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
      : hostVotes < challengerVotes
      ? 'bg-rose-50 border-rose-500 text-rose-800'
      : 'bg-slate-50 border-slate-200 text-slate-700';

  const challengerBoxClass =
    challengerVotes > hostVotes
      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
      : challengerVotes < hostVotes
      ? 'bg-rose-50 border-rose-500 text-rose-800'
      : 'bg-slate-50 border-slate-200 text-slate-700';

  const myVote = currentPlayerId ? votes[currentPlayerId] : undefined;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-rose-100 space-y-4 text-center">
        {everyoneVoted && (
          <span className="absolute top-3 right-4 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
            Everyone voted
          </span>
        )}

        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          {challenge.type === 'history_round' ? <Flag className="w-6 h-6" /> : <Gavel className="w-6 h-6" />}
        </div>

        <div>
          <h3 className="text-lg font-black text-[#1E1B4B]">
            Host Score Challenged! (Round {challenge.round_number})
          </h3>
          <p className="text-xs text-slate-600 font-semibold mt-1">
            {challenge.type === 'history_round'
              ? `${challenge.challenger_name || 'A player'} challenged ${hostName}'s Round ${challenge.round_number} score (${challenge.host_score} → ${challenge.proposed_score}).`
              : `Players challenged ${hostName}'s live Round ${challenge.round_number} score of ${challenge.host_score}.`}
          </p>
        </div>

        {/* Live Red/Green Scoreboard */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className={`p-3 rounded-2xl border-2 transition-colors duration-150 ${hostBoxClass}`}>
            <span className="text-[11px] font-bold block truncate">With {hostName} (Host)</span>
            <span className="text-2xl font-black mt-0.5 block">{hostVotes}</span>
          </div>

          <div className={`p-3 rounded-2xl border-2 transition-colors duration-150 ${challengerBoxClass}`}>
            <span className="text-[11px] font-bold block truncate">Host Cheated!</span>
            <span className="text-2xl font-black mt-0.5 block">{challengerVotes}</span>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 font-semibold">
          {votedCount} of {eligibleCount} players voted
          {!canFinalize && eligibleCount > 0 ? ` (need ${requiredVotes} / 70% to finalize)` : ''}
        </p>

        {isSpectator ? (
          <p className="text-[11px] text-purple-700 font-bold bg-purple-50 py-2.5 px-3 rounded-xl">
            👀 Watching live room vote...
          </p>
        ) : isHostUser ? (
          <p className="text-[11px] text-rose-700 font-bold bg-rose-50 py-2.5 px-3 rounded-xl">
            Host cannot vote on their own challenge. Waiting for players...
          </p>
        ) : (
          <div className="space-y-2.5">
            {!myVote ? (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  disabled={isBusy}
                  onClick={async () => {
                    setIsBusy(true);
                    try {
                      await voteHostChallenge('host');
                    } finally {
                      setIsBusy(false);
                    }
                  }}
                  className="py-3 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition"
                >
                  Host is Honest
                </button>
                <button
                  disabled={isBusy}
                  onClick={async () => {
                    setIsBusy(true);
                    try {
                      await voteHostChallenge('challengers');
                    } finally {
                      setIsBusy(false);
                    }
                  }}
                  className="py-3 px-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer shadow-md"
                >
                  Cheated! Apply Penalty
                </button>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-800 text-xs font-bold">
                Vote recorded ({myVote === 'host' ? 'Host is Honest' : 'Host Cheated'}).
              </div>
            )}

            <button
              type="button"
              disabled={!canFinalize || isBusy}
              onClick={async () => {
                setIsBusy(true);
                try {
                  await finalizeHostChallenge();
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
          </div>
        )}
      </div>
    </div>
  );
};
