import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MobileContainer } from '../components/MobileContainer';
import { useGameStore } from '../store/useGameStore';
import { Avatar } from '../components/Avatar';
import { AddRoundSheet } from '../components/AddRoundSheet';
import { EditRoundSheet } from '../components/EditRoundSheet';
import { GameCodeModal } from '../components/GameCodeModal';
import { TransferHostModal } from '../components/TransferHostModal';
import { CompleteGameModal } from '../components/CompleteGameModal';
import { HostSettingsModal } from '../components/HostSettingsModal';
import { ToastContainer } from '../components/ToastContainer';
import { SoundToggleButton } from '../components/SoundToggleButton';
import { ConnectionSignalBadge } from '../components/ConnectionSignalBadge';
import { soundEffects } from '../utils/soundEffects';
import { FloatingReactionsCanvas, EmojiReactionDock } from '../components/EmojiReactions';
import { GameTimerBadge } from '../components/GameTimerBadge';
import { RoundInfoButton } from '../components/RoundInfoButton';
import { PlayerRoundEvaluationPanel } from '../components/PlayerRoundEvaluationPanel';
import { RoundSparkleOverlay } from '../components/RoundSparkleOverlay';
import { EditDisputeOverlay } from '../components/EditDisputeOverlay';
import { HostChallengeOverlay } from '../components/HostChallengeOverlay';
import { Crown, Plus, BarChart2, CheckCircle2, Edit3, QrCode, LogOut, Eye, Settings, Lock, Flag, Gavel } from 'lucide-react';

export const HostDashboardScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const currentGame = useGameStore((state) => state.currentGame);
  const spectatorCount = useGameStore((state) => state.spectatorCount);
  const getRankings = useGameStore((state) => state.getRankings);
  const addRound = useGameStore((state) => state.addRound);
  const editRound = useGameStore((state) => state.editRound);
  const completeGame = useGameStore((state) => state.completeGame);
  const transferHost = useGameStore((state) => state.transferHost);
  const startHostRoulette = useGameStore((state) => state.startHostRoulette);
  const fetchGame = useGameStore((state) => state.fetchGame);
  const setAdmissionLock = useGameStore((state) => state.setAdmissionLock);
  const updateAccessSettings = useGameStore((state) => state.updateAccessSettings);
  const openRoundEntry = useGameStore((state) => state.openRoundEntry);
  const escalateEditDispute = useGameStore((state) => state.escalateEditDispute);
  const connectWebSocket = useGameStore((state) => state.connectWebSocket);
  const toasts = useGameStore((state) => state.toasts);
  const isPlayerEntryMode = currentGame?.score_entry_mode === 'player';
  const pendingDispute = currentGame?.pending_edit_dispute;

  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const allowPlayers = currentGame?.allow_players ?? true;
  const allowViewers = currentGame?.allow_viewers ?? true;
  const isRoomLocked = !allowPlayers && !allowViewers;

  const gameId = id || currentGame?.id || 'A7K9D2';

  React.useEffect(() => {
    if (gameId) {
      connectWebSocket(gameId);
      fetchGame(gameId);
    }
  }, [gameId, connectWebSocket, fetchGame]);

  const gameTitle = currentGame?.name || 'Friday Game Night';
  const rankings = getRankings();
  const rounds = currentGame?.rounds || [];

  const highestScore = rankings[0]?.totalScore || 0;

  const handleOpenAddSheet = async () => {
    await setAdmissionLock(true);
    setIsAddSheetOpen(true);
  };

  const handleCloseAddSheet = async () => {
    await setAdmissionLock(false);
    setIsAddSheetOpen(false);
  };

  const handleOpenEditSheet = async () => {
    await setAdmissionLock(true);
    setIsEditSheetOpen(true);
  };

  const handleCloseEditSheet = async () => {
    await setAdmissionLock(false);
    setIsEditSheetOpen(false);
  };

  const handleSaveRound = async (scores: Record<string, number>) => {
    await addRound(scores);
    soundEffects.playRoundSaved();
    await setAdmissionLock(false);
    setIsAddSheetOpen(false);
  };

  const handleSaveEdit = async (roundNumber: number, scores: Record<string, number>, note?: string) => {
    await editRound(roundNumber, scores, note);
  };

  const otherPlayers = (currentGame?.players || []).filter(
    (p) => p.id !== (currentGame?.hostId || (currentGame as any)?.host_id)
  );

  const handleFinishGame = async () => {
    try {
      setIsFinishing(true);
      await completeGame();
      setIsCompleteModalOpen(false);
      navigate(`/results/${gameId}`);
    } catch (err: any) {
      alert(err.message || 'Failed to complete game');
    } finally {
      setIsFinishing(false);
    }
  };

  const handleOpenTransferModal = () => {
    if (otherPlayers.length === 0) {
      if (confirm('No other players are currently in the room. Exiting will finish this game. Proceed?')) {
        handleFinishGame();
      }
      return;
    }
    setIsTransferModalOpen(true);
  };

  const handleSelectNewHost = async (newHostId: string) => {
    try {
      setIsTransferring(true);
      await transferHost(newHostId);
      setIsTransferModalOpen(false);
      navigate('/');
    } catch (err: any) {
      alert(err.message || 'Failed to transfer host');
      if (gameId) {
        fetchGame(gameId);
      }
    } finally {
      setIsTransferring(false);
    }
  };

  const handleStartRandomRoulette = async () => {
    try {
      setIsTransferring(true);
      await startHostRoulette();
      setIsTransferModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to start host roulette');
    } finally {
      setIsTransferring(false);
    }
  };

  return (
    <MobileContainer dark>
      <ToastContainer toasts={toasts} />
      <div className="flex-1 flex flex-col justify-between p-6 pt-8 pb-8 relative">
        {/* Top Live Bar & Corner Game ID */}
        <div>
          <div className="flex items-center justify-between mb-5 gap-2">
            {/* Title with live pulsating indicator */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="text-sm font-bold text-white tracking-wide truncate">
                {gameTitle}
              </span>
            </div>

            {/* Right Action Chips */}
            <div className="flex items-center gap-1.5 shrink-0">
              <GameTimerBadge
                startedAt={currentGame?.started_at}
                isPaused={currentGame?.is_paused}
                pausedAt={currentGame?.paused_at}
                totalPausedSeconds={currentGame?.total_paused_seconds}
                dark
              />
              <RoundInfoButton dark />

              {/* Corner Game ID & QR button (Locked when both restricted) */}
              {isRoomLocked ? (
                <div
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800/80 border border-amber-500/40 text-amber-300 text-xs font-bold"
                  title="Room Locked - New entries blocked"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Locked</span>
                </div>
              ) : (
                <button
                  onClick={() => setIsQrModalOpen(true)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800/90 border border-slate-700/80 text-slate-300 text-xs font-bold hover:bg-slate-700 transition cursor-pointer"
                  title="Show QR Code"
                >
                  <span>{gameId}</span>
                  <QrCode className="w-3.5 h-3.5 text-indigo-400" />
                </button>
              )}

              {/* Sound FX Mute Toggle & Signal Badge */}
              <ConnectionSignalBadge dark />
              <SoundToggleButton dark />

              {/* Host Settings Button (⚙️) */}
              <button
                onClick={() => setIsSettingsModalOpen(true)}
                className="p-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-700 transition cursor-pointer"
                title="Room Privacy & Admission Settings"
              >
                <Settings className="w-4 h-4 text-indigo-400" />
              </button>

              {/* Live Eye Counter (Only shown when viewers are watching) */}
              {spectatorCount > 0 && (
                <div
                  className="flex items-center gap-1 px-2 py-1 rounded-xl bg-slate-800/90 border border-slate-700/80 text-indigo-300 text-xs font-bold"
                  title="Live Viewers"
                >
                  <Eye className="w-3.5 h-3.5 text-indigo-400 stroke-[2.5]" />
                  <span>{spectatorCount}</span>
                </div>
              )}

              {/* Host Exit Button */}
              <button
                onClick={handleOpenTransferModal}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs font-bold hover:bg-rose-900/60 transition cursor-pointer"
                title="Transfer Host & Exit"
              >
                <LogOut className="w-3 h-3 text-rose-400" />
                <span>Exit</span>
              </button>
            </div>
          </div>

          {/* Paused Banner */}
          {currentGame?.is_paused && (
            <div className="mb-4 p-3 rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-black text-center">
              ⏸️ Match Paused by Host — Timers &amp; Scoring Frozen
            </div>
          )}

          {/* Central Circular Progress Metric */}
          <div className="flex flex-col items-center justify-center my-4">
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* Outer Glow & Gradient Arc */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#1E293B"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="url(#accentArc)"
                  strokeWidth="7"
                  strokeDasharray="264"
                  strokeDashoffset="66"
                  strokeLinecap="round"
                  fill="transparent"
                />
                <defs>
                  <linearGradient id="accentArc" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#8625FF" />
                    <stop offset="50%" stopColor="#7016E6" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-white tracking-tight">
                  {Math.round(highestScore)}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-0.5">
                  Round {currentGame?.rounds?.length || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Dark Leaderboard Player List */}
          <div className="space-y-2.5 mt-6">
            {rankings.map((item, index) => (
              <div
                key={item.player.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#170E33]/85 border border-[#2B1B54]/70 shadow-md backdrop-blur-sm"
              >
                <div className="flex items-center gap-3">
                  {index === 0 ? (
                    <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center">
                      <Crown className="w-4 h-4 text-amber-400 fill-amber-400" />
                    </div>
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center">
                      {index + 1}
                    </span>
                  )}
                  <Avatar name={item.player.name} size="sm" />
                  <div>
                    <span className="font-bold text-sm text-slate-100 block">
                      {item.player.id === (currentGame?.hostId || (currentGame as any)?.host_id)
                        ? `${item.player.name} Host (you)`
                        : item.player.name}
                    </span>
                  </div>
                </div>

                <span className="font-extrabold text-base text-white tracking-tight">
                  {item.totalScore.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Player-Entry Mode: Active Round Evaluation Panel */}
          {isPlayerEntryMode && currentGame?.active_round_entry && (
            <PlayerRoundEvaluationPanel game={currentGame} />
          )}

          {/* Player-Entry Mode: Edit Score Approval / Escalation Card */}
          {isPlayerEntryMode && pendingDispute && (
            <div className="mt-4 p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                  <Gavel className="w-4 h-4" />
                  <span>Edit Approval • Round {pendingDispute.round_number}</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200">
                  {pendingDispute.status === 'awaiting_room_vote'
                    ? 'Room Vote Active'
                    : pendingDispute.status === 'declined_by_player'
                    ? 'Declined by Player'
                    : 'Awaiting Player'}
                </span>
              </div>
              <p className="text-xs text-slate-200 font-semibold">
                {pendingDispute.target_player_name}: {pendingDispute.old_score} → {pendingDispute.new_score}
              </p>
              {pendingDispute.status !== 'awaiting_room_vote' ? (
                <button
                  type="button"
                  onClick={() => escalateEditDispute()}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer transition"
                >
                  Move Decision to Rest of Players (Room Vote)
                </button>
              ) : (
                <p className="text-[11px] text-purple-300 font-semibold">
                  Other players are voting on this dispute ({Object.keys(pendingDispute.votes || {}).length} voted)...
                </p>
              )}
            </div>
          )}
        </div>

        {/* Floating Reactions Canvas */}
        <FloatingReactionsCanvas />

        {/* Bottom Actions */}
        <div className="space-y-2.5 pt-3">
          {/* Reaction Bar for Host */}
          <div className="flex justify-center">
            <EmojiReactionDock dark />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {isPlayerEntryMode ? (
              <button
                onClick={openRoundEntry}
                disabled={Boolean(currentGame?.active_round_entry) || Boolean(currentGame?.is_paused)}
                className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-sm shadow-lg shadow-purple-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-purple-600/50 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Flag className="w-4 h-4 stroke-[2.5]" />
                <span>{currentGame?.active_round_entry ? 'Evaluating...' : 'Round Complete'}</span>
              </button>
            ) : (
              <button
                onClick={handleOpenAddSheet}
                disabled={Boolean(currentGame?.is_paused)}
                className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-sm shadow-lg shadow-purple-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-purple-600/50 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add Round</span>
              </button>
            )}

            <button
              onClick={handleOpenEditSheet}
              disabled={rounds.length === 0 || Boolean(currentGame?.pending_edit_dispute) || Boolean(currentGame?.is_paused)}
              className="py-3.5 px-4 rounded-2xl bg-slate-800 text-slate-200 font-bold text-sm border border-slate-700/80 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Edit3 className="w-4 h-4 text-indigo-400 stroke-[2.2]" />
              <span>Edit Scores</span>
            </button>
          </div>

          <button
            onClick={() => setIsCompleteModalOpen(true)}
            disabled={Boolean(currentGame?.is_paused)}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800/60 text-slate-400 font-semibold text-xs border border-slate-800 hover:bg-slate-800 hover:text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>End Match &amp; Show Winner</span>
          </button>
        </div>

        {/* Add Round Bottom Sheet */}
        <AddRoundSheet
          isOpen={isAddSheetOpen}
          onClose={handleCloseAddSheet}
          players={rankings.map(r => r.player)}
          onSave={handleSaveRound}
        />

        <RoundSparkleOverlay />
        <EditDisputeOverlay />
        <HostChallengeOverlay />

        {/* Edit Round Bottom Sheet */}
        <EditRoundSheet
          isOpen={isEditSheetOpen}
          onClose={handleCloseEditSheet}
          rounds={rounds}
          players={rankings.map(r => r.player)}
          onSaveEdit={handleSaveEdit}
        />

        {/* Game QR Modal */}
        <GameCodeModal
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
          gameId={gameId}
        />

        {/* Transfer Host Modal */}
        <TransferHostModal
          isOpen={isTransferModalOpen}
          onClose={() => setIsTransferModalOpen(false)}
          players={otherPlayers}
          onSelectNewHost={handleSelectNewHost}
          onStartRandomRoulette={handleStartRandomRoulette}
          isTransferring={isTransferring}
        />

        {/* Complete Game Confirmation Modal */}
        <CompleteGameModal
          isOpen={isCompleteModalOpen}
          onClose={() => setIsCompleteModalOpen(false)}
          onConfirm={handleFinishGame}
          isFinishing={isFinishing}
        />

        {/* Room Privacy & Admission Settings Modal */}
        <HostSettingsModal
          isOpen={isSettingsModalOpen}
          onClose={() => setIsSettingsModalOpen(false)}
          allowPlayers={allowPlayers}
          allowViewers={allowViewers}
          onUpdate={updateAccessSettings}
        />
      </div>
    </MobileContainer>
  );
};
