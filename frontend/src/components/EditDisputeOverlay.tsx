import React, { useState } from 'react';
import { Scale, Check, X, Gavel } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export const EditDisputeOverlay: React.FC = () => {
  const currentGame = useGameStore((state) => state.currentGame);
  const currentPlayerId = useGameStore((state) => state.currentPlayerId);
  const isSpectator = useGameStore((state) => state.isSpectator);
  const respondEditDispute = useGameStore((state) => state.respondEditDispute);
  const voteEditDispute = useGameStore((state) => state.voteEditDispute);

  const [isBusy, setIsBusy] = useState(false);

  const dispute = currentGame?.pending_edit_dispute;
  if (!dispute || isSpectator || !currentPlayerId) return null;

  const isTargetPlayer = currentPlayerId === dispute.target_player_id;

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
            Note: Declining an accurate edit may escalate to a room vote with penalty!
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

  // 2. Room Vote Popup for Eligible Other Players (excludes target player)
  if (!isTargetPlayer && dispute.status === 'awaiting_room_vote') {
    const myVote = dispute.votes?.[currentPlayerId];
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-purple-100 space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto">
            <Gavel className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#1E1B4B]">Room Dispute Vote</h3>
            <p className="text-xs text-slate-600 font-semibold mt-1">
              Host edited <strong>{dispute.target_player_name}&apos;s</strong> Round{' '}
              {dispute.round_number} score from <strong>{dispute.old_score}</strong> to{' '}
              <strong>{dispute.new_score}</strong>. Who is right?
            </p>
          </div>

          {myVote ? (
            <div className="p-3 rounded-xl bg-purple-50 text-purple-800 text-xs font-bold">
              Vote recorded ({myVote === 'host' ? 'Supported Host' : 'Supported Player'}). Waiting for others...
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
                Support {dispute.target_player_name}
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
                Support Host&apos;s Edit
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};
