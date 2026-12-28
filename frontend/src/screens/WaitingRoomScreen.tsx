import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MobileContainer } from '../components/MobileContainer';
import { useGameStore } from '../store/useGameStore';
import { Avatar } from '../components/Avatar';
import { CancelGameModal } from '../components/CancelGameModal';
import { HostSettingsModal } from '../components/HostSettingsModal';
import { ToastContainer } from '../components/ToastContainer';
import { ArrowLeft, Play, Copy, Check, Users, Eye, Settings, Lock, Clock, ShieldAlert } from 'lucide-react';

export const WaitingRoomScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const currentGame = useGameStore((state) => state.currentGame);
  const isHost = useGameStore((state) => state.isHost);
  const spectatorCount = useGameStore((state) => state.spectatorCount);
  const startGame = useGameStore((state) => state.startGame);
  const leaveGame = useGameStore((state) => state.leaveGame);
  const resetCurrentGame = useGameStore((state) => state.resetCurrentGame);
  const updateAccessSettings = useGameStore((state) => state.updateAccessSettings);
  const setRoundTimer = useGameStore((state) => state.setRoundTimer);
  const proposePenalty = useGameStore((state) => state.proposePenalty);
  const votePenalty = useGameStore((state) => state.votePenalty);
  const connectWebSocket = useGameStore((state) => state.connectWebSocket);
  const fetchGame = useGameStore((state) => state.fetchGame);
  const currentPlayerId = useGameStore((state) => state.currentPlayerId);
  const toasts = useGameStore((state) => state.toasts);

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [customTimerInput, setCustomTimerInput] = useState('');
  const [penaltyInput, setPenaltyInput] = useState(String(currentGame?.penalty_config?.proposed_penalty ?? 5));
  const [customMultInput, setCustomMultInput] = useState('');

  const isPlayerEntryMode = currentGame?.score_entry_mode === 'player';
  const penaltyCfg = currentGame?.penalty_config;
  const totalPlayers = Math.max(1, currentGame?.players?.length || 1);
  const penaltyYesVotes = Object.values(penaltyCfg?.penalty_votes || {}).filter(Boolean).length;
  const multYesVotes = Object.values(penaltyCfg?.multiplier_votes || {}).filter(Boolean).length;
  const isPenaltyPassed = penaltyYesVotes > totalPlayers / 2;
  const isMultPassed = multYesVotes > totalPlayers / 2;
  const canStartPlayerMode = !isPlayerEntryMode || (isPenaltyPassed && isMultPassed);

  const allowPlayers = currentGame?.allow_players ?? true;
  const allowViewers = currentGame?.allow_viewers ?? true;
  const isRoomLocked = !allowPlayers && !allowViewers;

  const gameId = id || currentGame?.id || 'A7K9D2';
  const players = currentGame?.players || [];

  React.useEffect(() => {
    if (gameId) {
      connectWebSocket(gameId);
      fetchGame(gameId);
    }
  }, [gameId, connectWebSocket, fetchGame]);

  React.useEffect(() => {
    if (currentGame && currentGame.status === 'in_progress') {
      if (isHost) {
        navigate(`/host-dashboard/${gameId}`);
      } else {
        navigate(`/leaderboard/${gameId}`);
      }
    }
  }, [currentGame?.status, isHost, gameId, navigate]);

  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(gameId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartGame = async () => {
    await startGame();
    navigate(`/host-dashboard/${gameId}`);
  };

  const handleConfirmExit = async () => {
    setIsCancelModalOpen(false);
    if (isHost) {
      await resetCurrentGame();
    } else {
      await leaveGame();
    }
    navigate('/');
  };

  return (
    <MobileContainer>
      <ToastContainer toasts={toasts} />
      <div className="flex-1 flex flex-col justify-between p-6 pt-8 pb-8">
        {/* Top Header */}
        <div>
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-700 hover:bg-white/60 transition cursor-pointer"
              title={isHost ? 'Cancel Game' : 'Leave Room'}
            >
              <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
            </button>

            <div className="flex items-center gap-2">
              {isHost && (
                <button
                  onClick={() => setIsSettingsModalOpen(true)}
                  className="p-2 rounded-xl bg-white shadow-xs border border-slate-200 text-slate-600 hover:text-indigo-600 transition cursor-pointer"
                  title="Room Privacy & Access Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
              )}

              {spectatorCount > 0 && (
                <div
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white shadow-xs border border-slate-200/80 text-slate-700 text-xs font-bold"
                  title="Live Viewers"
                >
                  <Eye className="w-3.5 h-3.5 text-indigo-600 stroke-[2.5]" />
                  <span>{spectatorCount}</span>
                </div>
              )}
            </div>
          </div>

          <div className="text-center mt-1 mb-6">
            <h1 className="text-2xl font-bold text-[#1E1B4B]">Waiting Room</h1>
            <p className="text-sm text-slate-500 font-medium mt-1">Waiting for more players...</p>
          </div>

          {/* Player Crowd Silhouette Banner */}
          <div className="flex justify-center items-center gap-2 mb-6 opacity-30 text-indigo-950">
            <Users className="w-6 h-6" />
            <Users className="w-8 h-8" />
            <Users className="w-6 h-6" />
          </div>

          {/* Real-time Player List Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-4 shadow-lg shadow-indigo-100/60 border border-slate-100 divide-y divide-slate-100">
            {players.map((player) => {
              const hostId = currentGame?.hostId || (currentGame as any)?.host_id;
              const isHostPlayer = player.id === hostId;
              const isSelf = player.id === currentPlayerId;
              const displayName = isSelf
                ? (isHostPlayer ? `${player.name} Host (you)` : `${player.name} (you)`)
                : (isHostPlayer ? `${player.name} Host` : player.name);

              return (
                <div key={player.id} className="flex items-center justify-between py-3.5 px-2 first:pt-1 last:pb-1">
                  <div className="flex items-center gap-3.5">
                    <Avatar name={player.name} size="md" />
                    <span className="font-bold text-sm text-[#1E1B4B]">{displayName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-semibold text-emerald-600">Connected</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Player-Entry Mode: Timer & Majority Penalty Voting */}
          {isPlayerEntryMode && (
            <div className="mt-4 bg-white/95 rounded-3xl p-4 shadow-md border border-purple-100 space-y-4">
              {/* 1. Host-Only Score Entry Time Limit */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-600" />
                    <span>Score Entry Timer</span>
                  </span>
                  <span className="text-xs font-black text-purple-700">
                    {currentGame?.round_time_limit || 60}s
                  </span>
                </div>

                {isHost ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[30, 60, 90].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setRoundTimer(sec)}
                          className={`py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition ${
                            (currentGame?.round_time_limit || 60) === sec
                              ? 'bg-purple-700 text-white border-purple-700'
                              : 'bg-purple-50 text-purple-900 border-purple-200'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const val = parseInt(customTimerInput, 10);
                          if (val >= 10 && val <= 600) setRoundTimer(val);
                        }}
                        className="py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer"
                      >
                        Custom
                      </button>
                    </div>
                    <input
                      type="number"
                      min={10}
                      max={600}
                      value={customTimerInput}
                      onChange={(e) => setCustomTimerInput(e.target.value)}
                      onBlur={() => {
                        const val = parseInt(customTimerInput, 10);
                        if (val >= 10 && val <= 600) setRoundTimer(val);
                      }}
                      placeholder="Custom seconds (10-600)..."
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-[#1E1B4B]"
                    />
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 font-semibold">
                    Host set {currentGame?.round_time_limit || 60} seconds per round to submit scores.
                  </p>
                )}
              </div>

              {/* 2. Penalty Point Decision (>50% Majority Vote) */}
              <div className="pt-3 border-t border-purple-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Penalty Vote (&gt;50% Required)</span>
                  </span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isPenaltyPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                    {penaltyYesVotes}/{totalPlayers} Agreed
                  </span>
                </div>

                {isHost && (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step="1"
                      value={penaltyInput}
                      onChange={(e) => setPenaltyInput(e.target.value)}
                      placeholder="Penalty pts (e.g. 0, 5)"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E1B4B]"
                    />
                    <button
                      type="button"
                      onClick={() => proposePenalty(Math.max(0, parseFloat(penaltyInput) || 0), undefined)}
                      className="px-3 py-1.5 rounded-xl bg-purple-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Propose
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between bg-purple-50/70 px-3 py-2 rounded-xl">
                  <span className="text-xs font-bold text-[#1E1B4B]">
                    Penalty: <strong>{penaltyCfg?.proposed_penalty ?? 5} pts</strong>
                  </span>
                  {currentPlayerId && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => votePenalty('penalty', true)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          penaltyCfg?.penalty_votes?.[currentPlayerId] === true
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        Agree
                      </button>
                      <button
                        type="button"
                        onClick={() => votePenalty('penalty', false)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          penaltyCfg?.penalty_votes?.[currentPlayerId] === false
                            ? 'bg-rose-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Repeat-Cheat Multiplier Vote (>50% Majority Vote) */}
              <div className="pt-3 border-t border-purple-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-purple-900">
                    Repeat-Cheat Multiplier
                  </span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isMultPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                    {multYesVotes}/{totalPlayers} Agreed
                  </span>
                </div>

                {isHost && (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { label: 'No Inc (1x)', val: 1 },
                        { label: 'x2', val: 2 },
                        { label: 'x3', val: 3 },
                        { label: 'x4', val: 4 },
                      ].map((m) => (
                        <button
                          key={m.val}
                          type="button"
                          onClick={() => proposePenalty(undefined, m.val)}
                          className={`py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border ${
                            (penaltyCfg?.proposed_multiplier ?? 2) === m.val
                              ? 'bg-purple-700 text-white border-purple-700'
                              : 'bg-purple-50 text-purple-900 border-purple-200'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        step="0.5"
                        value={customMultInput}
                        onChange={(e) => setCustomMultInput(e.target.value)}
                        placeholder="Custom multiplier..."
                        className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-[#1E1B4B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const v = parseFloat(customMultInput);
                          if (v >= 1) proposePenalty(undefined, v);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Set
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between bg-purple-50/70 px-3 py-2 rounded-xl">
                  <span className="text-xs font-bold text-[#1E1B4B]">
                    Escalation: <strong>{(penaltyCfg?.proposed_multiplier ?? 2) <= 1 ? 'No Increase (1x)' : `${penaltyCfg?.proposed_multiplier}x`}</strong>
                  </span>
                  {currentPlayerId && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => votePenalty('multiplier', true)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          penaltyCfg?.multiplier_votes?.[currentPlayerId] === true
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        Agree
                      </button>
                      <button
                        type="button"
                        onClick={() => votePenalty('multiplier', false)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          penaltyCfg?.multiplier_votes?.[currentPlayerId] === false
                            ? 'bg-rose-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Game ID & Host Start CTA */}
        <div className="space-y-4 pt-4">
          {/* Game ID Badge with Copy (Disabled if room locked) */}
          {isRoomLocked ? (
            <div className="flex items-center justify-between bg-amber-50 px-5 py-3 rounded-2xl border border-amber-200/80 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Game Code</span>
                  <span className="text-xs font-bold text-amber-900">Room Locked • Entries Disabled</span>
                </div>
              </div>
              <span className="text-[10px] font-black uppercase text-amber-700 px-2 py-0.5 rounded-md bg-amber-200/60">
                Private
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-slate-200/80 shadow-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Game ID</span>
                <span className="text-base font-black tracking-widest text-[#1E1B4B]">{gameId}</span>
              </div>
              <button
                onClick={handleCopyId}
                className="p-2 rounded-xl text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                title="Copy Game ID"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}

          {/* Start Game CTA - ONLY VISIBLE TO HOST */}
          {isHost ? (
            <button
              disabled={!canStartPlayerMode}
              onClick={handleStartGame}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-base shadow-lg shadow-purple-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>{canStartPlayerMode ? 'Start Game' : 'Waiting for >50% Penalty Votes...'}</span>
              <Play className="w-4 h-4 fill-white ml-1" />
            </button>
          ) : (
            <div className="w-full py-3.5 px-4 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-center justify-center gap-2 text-indigo-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>Waiting for Host to start the game...</span>
            </div>
          )}
        </div>

        {/* Exit Confirmation Modal */}
        <CancelGameModal
          isOpen={isCancelModalOpen}
          onClose={() => setIsCancelModalOpen(false)}
          onConfirm={handleConfirmExit}
          isHost={isHost}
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
