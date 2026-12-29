import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileContainer } from '../components/MobileContainer';
import type { ScoringRule, ScoreEntryMode } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { ArrowLeft, ArrowRight, Gamepad2, Trophy, ArrowDown, HelpCircle, User, Crown, Users, Sparkles, Clock } from 'lucide-react';
import { GameControllerAccent } from '../components/Illustrations';

export const CreateGameScreen: React.FC = () => {
  const navigate = useNavigate();
  const createGame = useGameStore((state) => state.createGame);

  const [gameName, setGameName] = useState('Friday Game Night');
  const [hostName, setHostName] = useState('');
  const [scoringRule, setScoringRule] = useState<ScoringRule>('highest_wins');
  const [scoreEntryMode, setScoreEntryMode] = useState<ScoreEntryMode | null>(null);
  const [step, setStep] = useState<'details' | 'timer'>('details');
  const [timerChoice, setTimerChoice] = useState<'30' | '60' | '90' | 'custom'>('60');
  const [customTimer, setCustomTimer] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const resolvedTimerSeconds =
    timerChoice === 'custom' ? parseInt(customTimer, 10) : parseInt(timerChoice, 10);
  const isTimerValid =
    timerChoice !== 'custom' || (!Number.isNaN(resolvedTimerSeconds) && resolvedTimerSeconds >= 10 && resolvedTimerSeconds <= 600);

  const handleCreate = async () => {
    if (!gameName.trim()) {
      alert('Please enter a game name');
      return;
    }
    if (!hostName.trim()) {
      alert('Please enter your name');
      return;
    }
    if (!scoreEntryMode) {
      alert('Please choose who enters scores');
      return;
    }
    if (scoreEntryMode === 'player' && step === 'details') {
      setStep('timer');
      return;
    }
    if (scoreEntryMode === 'player' && !isTimerValid) {
      alert('Please enter a valid custom time between 10 and 600 seconds.');
      return;
    }
    try {
      setIsLoading(true);
      const newGame = await createGame(
        gameName.trim(),
        scoringRule,
        hostName.trim(),
        scoreEntryMode,
        scoreEntryMode === 'player' ? resolvedTimerSeconds : 60
      );
      navigate(`/game-created/${newGame.id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to create game');
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'timer') {
    return (
      <MobileContainer>
        <div className="flex-1 flex flex-col justify-between p-6 pt-8 pb-8 relative">
          <div>
            <button
              onClick={() => setStep('details')}
              className="p-2 -ml-2 rounded-xl text-slate-700 hover:bg-white/60 transition cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
            </button>

            <div className="mt-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-[#1E1B4B]">Score Entry Time</h1>
              <p className="text-sm text-slate-500 font-medium mt-1">
                How much time should each player get to submit their score per round?
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: '30', label: '30 Seconds', sub: 'Fast pace' },
                  { id: '60', label: '60 Seconds', sub: 'Balanced' },
                  { id: '90', label: '90 Seconds', sub: 'Relaxed' },
                  { id: 'custom', label: 'Custom', sub: '10 – 600 sec' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimerChoice(opt.id as '30' | '60' | '90' | 'custom')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      timerChoice === opt.id
                        ? 'bg-purple-700 text-white border-purple-700 shadow-md shadow-purple-500/25'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    <span className="text-sm font-black block">{opt.label}</span>
                    <span className={`text-[11px] font-semibold ${timerChoice === opt.id ? 'text-purple-200' : 'text-slate-400'}`}>
                      {opt.sub}
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom input box ONLY visible when Custom is selected */}
              {timerChoice === 'custom' && (
                <div className="p-4 rounded-2xl bg-white border border-purple-200 shadow-xs space-y-2">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Enter Custom Time (Seconds)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={600}
                    value={customTimer}
                    onChange={(e) => setCustomTimer(e.target.value)}
                    placeholder="e.g. 45 (between 10 and 600)"
                    autoFocus
                    className="w-full bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 text-[#1E1B4B] font-bold text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="relative pt-6">
            <button
              onClick={handleCreate}
              disabled={!isTimerValid || isLoading}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-base shadow-lg shadow-purple-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isLoading ? 'Creating...' : 'Generate Room Code & QR'}</span>
              <ArrowRight className="w-5 h-5 ml-1 stroke-[2.5]" />
            </button>

            <GameControllerAccent className="absolute -bottom-6 right-0" />
          </div>
        </div>
      </MobileContainer>
    );
  }

  return (
    <MobileContainer>
      <div className="flex-1 flex flex-col justify-between p-6 pt-8 pb-8 relative">
        {/* Top Header */}
        <div>
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-xl text-slate-700 hover:bg-white/60 transition cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
          </button>

          <div className="mt-4 mb-8">
            <h1 className="text-2xl font-bold text-[#1E1B4B]">Create Scoring Room</h1>
            <p className="text-sm text-slate-500 font-medium mt-1">Set up your scoring room</p>
          </div>

          {/* Form Fields */}
          <div className="space-y-5">
            {/* Host Name Input */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Your Name (Host)
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-indigo-500">
                  <User className="w-5 h-5 stroke-[2.2]" />
                </div>
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="Enter your name (e.g. Alex)"
                  className="w-full bg-white pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200/80 text-[#1E1B4B] font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-xs"
                />
              </div>
            </div>

            {/* Game Name Input */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Room / Match Name
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-indigo-500">
                  <Gamepad2 className="w-5 h-5 stroke-[2.2]" />
                </div>
                <input
                  type="text"
                  value={gameName}
                  onChange={(e) => setGameName(e.target.value)}
                  placeholder="e.g. Friday Uno Night"
                  className="w-full bg-white pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200/80 text-[#1E1B4B] font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-xs"
                />
              </div>
            </div>

            {/* Scoring Rule Option */}
            <div>
              <div className="flex items-center gap-1.5 mb-2.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Scoring Rule
                </label>
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Highest Score Wins */}
                <button
                  type="button"
                  onClick={() => setScoringRule('highest_wins')}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    scoringRule === 'highest_wins'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/25'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`p-2 rounded-xl mb-2 ${scoringRule === 'highest_wins' ? 'bg-indigo-500' : 'bg-slate-100'}`}>
                    <Trophy className={`w-5 h-5 ${scoringRule === 'highest_wins' ? 'text-amber-300' : 'text-slate-600'}`} />
                  </div>
                  <span className="text-xs font-bold leading-tight">Highest<br />Score Wins</span>
                </button>

                {/* Lowest Score Wins */}
                <button
                  type="button"
                  onClick={() => setScoringRule('lowest_wins')}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    scoringRule === 'lowest_wins'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/25'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`p-2 rounded-xl mb-2 ${scoringRule === 'lowest_wins' ? 'bg-indigo-500' : 'bg-slate-100'}`}>
                    <div className="flex gap-0.5">
                      <ArrowDown className={`w-4 h-4 ${scoringRule === 'lowest_wins' ? 'text-amber-300' : 'text-slate-600'}`} />
                      <ArrowDown className={`w-4 h-4 ${scoringRule === 'lowest_wins' ? 'text-amber-300' : 'text-slate-600'}`} />
                    </div>
                  </div>
                  <span className="text-xs font-bold leading-tight">Lowest<br />Score Wins</span>
                </button>
              </div>
            </div>

            {/* Score Entry Mode Choice */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2.5">
                Who Enters Scores?
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setScoreEntryMode('host')}
                  className={`p-3.5 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    scoreEntryMode === 'host'
                      ? 'bg-purple-700 text-white border-purple-700 shadow-md shadow-purple-500/25'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Crown className={`w-5 h-5 mb-1.5 ${scoreEntryMode === 'host' ? 'text-amber-300' : 'text-purple-600'}`} />
                  <span className="text-xs font-bold leading-tight">Host Enters<br />All Scores</span>
                </button>

                <button
                  type="button"
                  onClick={() => setScoreEntryMode('player')}
                  className={`relative p-3.5 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    scoreEntryMode === 'player'
                      ? 'bg-purple-700 text-white border-purple-700 shadow-md shadow-purple-500/25'
                      : 'bg-white text-slate-700 border-purple-200 hover:border-purple-300'
                  }`}
                >
                  <span
                    className={`absolute -top-2.5 right-2.5 text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full shadow-xs ${
                      scoreEntryMode === 'player'
                        ? 'bg-amber-300 text-purple-950'
                        : 'bg-purple-100 text-purple-700 border border-purple-200'
                    }`}
                  >
                    Most Fun
                  </span>
                  <Users className={`w-5 h-5 mb-1.5 ${scoreEntryMode === 'player' ? 'text-amber-300' : 'text-purple-600'}`} />
                  <span className="text-xs font-bold leading-tight">Each Player<br />Enters Own</span>
                </button>
              </div>

              {/* Friendly Reassuring Speech-Bubble Callout pointing from Each Player Enters Own */}
              {scoreEntryMode !== 'host' && (
                <div className="relative mt-3.5 p-3 rounded-2xl bg-purple-50/90 border border-purple-200/80 flex items-start gap-2.5">
                  {/* Upward speech-bubble pointer aligned under the right card */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-[7px] right-[23%] w-3 h-3 rotate-45 bg-purple-50 border-l border-t border-purple-200/80"
                  />
                  <Sparkles className="w-4 h-4 text-purple-600 shrink-0 mt-0.5 relative z-10" />
                  <p className="text-[11px] text-purple-950/90 font-medium leading-relaxed relative z-10">
                    <span className="font-bold text-purple-800">&ldquo;Don&apos;t fear cheating!&rdquo;</span>{' '}
                    With Host approval, auto-penalties &amp; live room voting, nobody gets away with fake scores. Give me one chance over Classic Mode — you&apos;ll love it!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="relative pt-6">
          <button
            onClick={handleCreate}
            disabled={!gameName.trim() || !hostName.trim() || !scoreEntryMode || isLoading}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-base shadow-lg shadow-purple-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{isLoading ? 'Creating...' : 'Create Scoring Room'}</span>
            <ArrowRight className="w-5 h-5 ml-1 stroke-[2.5]" />
          </button>

          <GameControllerAccent className="absolute -bottom-6 right-0" />
        </div>
      </div>
    </MobileContainer>
  );
};
