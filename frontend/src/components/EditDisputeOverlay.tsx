import React, { useState, useEffect } from 'react';
import { Scale, Check, X, Gavel, Eye, Coins } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { getOrCreateDeviceToken } from '../services/api';
import { CoinToss3D } from './CoinToss3D';

export const EditDisputeOverlay: React.FC = () => {
  const currentGame = useGameStore((state) => state.currentGame);
  const currentPlayerId = useGameStore((state) => state.currentPlayerId);
  const isHost = useGameStore((state) => state.isHost);
  const isSpectator = useGameStore((state) => state.isSpectator);
  const spectatorCount = useGameStore((state) => state.spectatorCount);
  const respondEditDispute = useGameStore((state) => state.respondEditDispute);
  const voteEditDispute = useGameStore((state) => state.voteEditDispute);
  const finalizeEditDispute = useGameStore((state) => state.finalizeEditDispute);
  const passEditToAudience = useGameStore((state) => state.passEditToAudience);
  const voteAudienceTiebreak = useGameStore((state) => state.voteAudienceTiebreak);
  const finalizeAudienceTiebreak = useGameStore((state) => state.finalizeAudienceTiebreak);
  const startEditCoinToss = useGameStore((state) => state.startEditCoinToss);
  const tossEditCoin = useGameStore((state) => state.tossEditCoin);
  const applyEditCoinResult = useGameStore((state) => state.applyEditCoinResult);

  const [isBusy, setIsBusy] = useState(false);
  const [coinLanded, setCoinLanded] = useState(false);

  const dispute = currentGame?.pending_edit_dispute;

  useEffect(() => {
    if (dispute?.status !== 'coin_tossing') {
      setCoinLanded(false);
    }
  }, [dispute?.status]);

  if (!dispute || !currentGame) return null;
  if (!isSpectator && !currentPlayerId) return null;
  if (isSpectator && dispute.status === 'awaiting_player') return null;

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

  // 2. Room Vote Active (100% participation required; Tie unlocks Audience Tie-Breaker or 3D Fate Coin)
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

    const everyoneVoted = eligibleCount === 0 || votedCount >= eligibleCount;
    const isTied = everyoneVoted && hostVotes === playerVotes;
    const canFinalize = everyoneVoted && !isTied;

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
    const hasAudience = (currentGame.spectator_count ?? currentGame.spectators?.length ?? spectatorCount) > 0;

    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-purple-100 space-y-4 text-center">
          {everyoneVoted && eligibleCount > 0 && (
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
                {votedCount} of {eligibleCount} eligible players voted (100% required)
              </p>

              {isHostUser ? (
                <div className="space-y-2">
                  {/* Done button: turns disabled black & white if tied or <100% */}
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
                        : isTied
                        ? 'bg-neutral-300 text-neutral-600 grayscale opacity-65 cursor-not-allowed'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isBusy
                      ? 'Applying Decision...'
                      : isTied
                      ? "It's a Tie! (Done Disabled)"
                      : 'Done — Apply Majority Decision'}
                  </button>

                  {/* Tie-Breaker CTA */}
                  {isTied && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={async () => {
                        setIsBusy(true);
                        try {
                          if (hasAudience) {
                            await passEditToAudience();
                          } else {
                            await startEditCoinToss();
                          }
                        } finally {
                          setIsBusy(false);
                        }
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-700 text-white font-black text-xs shadow-lg shadow-amber-500/30 cursor-pointer hover:opacity-95 transition flex items-center justify-center gap-1.5"
                    >
                      {hasAudience ? (
                        <>
                          <Eye className="w-4 h-4" />
                          <span>Deadlock! Let the Audience Break the Tie!</span>
                        </>
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Deadlock! Let ScoreSync&apos;s Fate Coin Decide!</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-purple-700 font-bold">
                  {isTied
                    ? '⚖️ Votes are tied! Waiting for Host to start the tie-breaker...'
                    : isSpectator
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

  // 3. Audience Tie-Breaker Vote (Zero Penalty!)
  if (dispute.status === 'awaiting_audience_tiebreak') {
    const audVotes = dispute.audience_votes || {};
    const totalAud = Math.max(1, currentGame.spectator_count ?? currentGame.spectators?.length ?? spectatorCount);
    const audHost = Object.values(audVotes).filter((v) => v === 'host').length;
    const audPlayer = Object.values(audVotes).filter((v) => v === 'player').length;
    const audTotalVoted = audHost + audPlayer;
    const audEveryoneVoted = audTotalVoted >= totalAud;
    const audTied = audEveryoneVoted && audHost === audPlayer;
    const canFinalizeAud = audEveryoneVoted && !audTied;
    const myAudVote = isSpectator ? audVotes[getOrCreateDeviceToken()] : undefined;

    const hostBoxClass =
      audHost > audPlayer
        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
        : audHost < audPlayer
        ? 'bg-rose-50 border-rose-500 text-rose-800'
        : 'bg-slate-50 border-slate-200 text-slate-700';

    const playerBoxClass =
      audPlayer > audHost
        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
        : audPlayer < audHost
        ? 'bg-rose-50 border-rose-500 text-rose-800'
        : 'bg-slate-50 border-slate-200 text-slate-700';

    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-amber-200 space-y-4 text-center">
          {audEveryoneVoted && (
            <span className="absolute top-3 right-4 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              Everyone voted
            </span>
          )}

          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <Eye className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-lg font-black text-[#1E1B4B]">Audience Tie-Breaker!</h3>
            <p className="text-xs text-slate-600 font-semibold mt-1">
              Players tied! Audience decides whether {hostName}&apos;s edit ({dispute.old_score} → {dispute.new_score}) stands. <em>(No penalty applied)</em>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className={`p-3 rounded-2xl border-2 ${hostBoxClass}`}>
              <span className="text-[11px] font-bold block truncate">With {hostName} (Host)</span>
              <span className="text-2xl font-black mt-0.5 block">{audHost}</span>
            </div>
            <div className={`p-3 rounded-2xl border-2 ${playerBoxClass}`}>
              <span className="text-[11px] font-bold block truncate">With {dispute.target_player_name}</span>
              <span className="text-2xl font-black mt-0.5 block">{audPlayer}</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 font-semibold">
            {audTotalVoted} of {totalAud} audience voted
          </p>

          {isSpectator ? (
            myAudVote ? (
              <div className="p-3 rounded-xl bg-amber-50 text-amber-900 text-xs font-bold">
                Your tie-breaker vote is in! Waiting for Host...
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  disabled={isBusy}
                  onClick={async () => {
                    setIsBusy(true);
                    try {
                      await voteAudienceTiebreak('player');
                    } finally {
                      setIsBusy(false);
                    }
                  }}
                  className="py-3 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                >
                  With {dispute.target_player_name}
                </button>
                <button
                  disabled={isBusy}
                  onClick={async () => {
                    setIsBusy(true);
                    try {
                      await voteAudienceTiebreak('host');
                    } finally {
                      setIsBusy(false);
                    }
                  }}
                  className="py-3 px-2 rounded-xl bg-gradient-to-r from-[#4A10A8] to-[#8625FF] text-white font-bold text-xs cursor-pointer shadow-md"
                >
                  With {hostName} (Host)
                </button>
              </div>
            )
          ) : isHostUser ? (
            <div className="space-y-2">
              <button
                type="button"
                disabled={!canFinalizeAud || isBusy}
                onClick={async () => {
                  setIsBusy(true);
                  try {
                    await finalizeAudienceTiebreak();
                  } finally {
                    setIsBusy(false);
                  }
                }}
                className={`w-full py-3 rounded-xl font-black text-xs transition ${
                  canFinalizeAud
                    ? 'bg-gradient-to-r from-[#4A10A8] to-[#8625FF] text-white cursor-pointer shadow-md'
                    : audTied
                    ? 'bg-neutral-300 text-neutral-600 grayscale opacity-65 cursor-not-allowed'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {audTied ? 'Audience Also Tied!' : 'Done — Apply Audience Verdict'}
              </button>

              {audTied && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={async () => {
                    setIsBusy(true);
                    try {
                      await startEditCoinToss();
                    } finally {
                      setIsBusy(false);
                    }
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-700 text-white font-black text-xs shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Coins className="w-4 h-4" />
                  <span>Let ScoreSync&apos;s Fate Coin Decide!</span>
                </button>
              )}
            </div>
          ) : (
            <p className="text-[11px] text-purple-700 font-bold">
              👀 Audience is breaking the tie...
            </p>
          )}
        </div>
      </div>
    );
  }

  // 4. 3D Fair Coin Toss (Visible on ALL Screens: Host, Players & Audience)
  if (dispute.status === 'coin_toss_ready' || dispute.status === 'coin_tossing') {
    const isTossing = dispute.status === 'coin_tossing';

    return (
      <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-amber-200 space-y-4 text-center">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
              Tie-Breaker • Zero Penalty
            </span>
            <h3 className="text-lg font-black text-[#1E1B4B] mt-2">
              ScoreSync&apos;s Coin of Fate
            </h3>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Round {dispute.round_number} Edit ({dispute.old_score} → {dispute.new_score})
            </p>
          </div>

          <CoinToss3D
            hostName={hostName}
            playerName={dispute.target_player_name}
            isTossing={isTossing}
            result={dispute.coin_result}
            startedAt={dispute.coin_started_at}
            onLanded={() => setCoinLanded(true)}
          />

          {isHostUser ? (
            !isTossing ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={async () => {
                  setIsBusy(true);
                  try {
                    await tossEditCoin();
                  } finally {
                    setIsBusy(false);
                  }
                }}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-700 text-white font-black text-sm shadow-lg shadow-amber-500/30 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Coins className="w-4 h-4" />
                <span>{isBusy ? 'Starting Toss...' : 'Flip the Coin of Fate!'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!coinLanded || isBusy}
                onClick={async () => {
                  setIsBusy(true);
                  try {
                    await applyEditCoinResult();
                  } finally {
                    setIsBusy(false);
                  }
                }}
                className={`w-full py-3.5 px-6 rounded-2xl font-black text-sm transition ${
                  coinLanded
                    ? 'bg-gradient-to-r from-[#4A10A8] to-[#8625FF] text-white shadow-lg cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isBusy ? 'Applying...' : coinLanded ? 'Apply Decision' : 'Waiting for Coin to Land...'}
              </button>
            )
          ) : (
            <p className="text-[11px] text-purple-700 font-bold">
              {!isTossing
                ? `Waiting for ${hostName} to flip the coin...`
                : coinLanded
                ? `Waiting for ${hostName} to apply the result...`
                : 'Watch the coin closely! 👀'}
            </p>
          )}
        </div>
      </div>
    );
  }

  return null;
};
