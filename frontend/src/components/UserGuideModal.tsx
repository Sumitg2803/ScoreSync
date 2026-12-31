import React, { useState } from 'react';
import { FeedbackModal } from './FeedbackModal';
import { useGameStore } from '../store/useGameStore';
import { computeEffectiveMaintenance } from './MaintenanceOverlay';
import {
  BookOpen,
  X,
  Crown,
  Gamepad2,
  QrCode,
  Users,
  PlusCircle,
  Edit3,
  ShieldAlert,
  Dices,
  Trophy,
  RotateCcw,
  Sparkles,
  Smartphone,
  LogOut,
  Layers,
  Lightbulb,
  FileX,
  Flame,
  CheckCircle2,
  Eye,
  Settings,
  Lock,
  MessageSquare,
  Clock,
  Scale,
  Gavel,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({ isOpen, onClose }) => {
  // Default tab is "why" as requested
  const [activeTab, setActiveTab] = useState<'why' | 'host' | 'player' | 'viewer'>('why');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const maintenance = useGameStore((state) => state.maintenance);
  const { disableFeedback, masterShutdown } = computeEffectiveMaintenance(maintenance);
  const isFeedbackLocked = disableFeedback || masterShutdown;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-white w-full max-w-md max-h-[90vh] rounded-[32px] flex flex-col shadow-2xl overflow-hidden border border-slate-100"
        >
          {/* Header */}
          <div className="p-5 pb-3 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-purple-50/60 via-indigo-50/60 to-amber-50/60">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#4A10A8] to-[#8625FF] text-white flex items-center justify-center shadow-md shadow-purple-500/25">
                <BookOpen className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h2 className="text-base font-black text-[#1E1B4B] tracking-tight">ScoreSync Guide</h2>
                <p className="text-[11px] text-slate-500 font-semibold">Play • Score • Enjoy without chaos</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-white/80 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 4-Way Segmented Tab Selector */}
          <div className="p-2 bg-slate-50 border-b border-slate-100">
            <div className="flex bg-slate-200/80 p-1 rounded-2xl max-w-sm mx-auto">
              <button
                onClick={() => setActiveTab('why')}
                className={`flex-1 py-1.5 px-1.5 text-[10px] sm:text-[11px] font-black rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'why'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Why Use?</span>
              </button>
              <button
                onClick={() => setActiveTab('host')}
                className={`flex-1 py-1.5 px-1.5 text-[10px] sm:text-[11px] font-black rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'host'
                    ? 'bg-gradient-to-r from-[#4A10A8] to-[#7016E6] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Host</span>
              </button>
              <button
                onClick={() => setActiveTab('player')}
                className={`flex-1 py-1.5 px-1.5 text-[10px] sm:text-[11px] font-black rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'player'
                    ? 'bg-gradient-to-r from-[#4A10A8] to-[#7016E6] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Player</span>
              </button>
              <button
                onClick={() => setActiveTab('viewer')}
                className={`flex-1 py-1.5 px-1.5 text-[10px] sm:text-[11px] font-black rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'viewer'
                    ? 'bg-gradient-to-r from-[#7016E6] to-[#8625FF] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Viewer</span>
              </button>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 text-left text-slate-700">
            {/* TAB 1: WHY SCORESYNC? (OPENS FIRST) */}
            {activeTab === 'why' && (
              <>
                {/* Hero Nostalgia Card */}
                <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 p-4 rounded-3xl text-white shadow-md shadow-orange-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Flame className="w-5 h-5 text-amber-200 animate-pulse" />
                    <h3 className="font-black text-sm tracking-wide uppercase text-amber-100">
                      RIP Pen & Paper! 🪦🎉
                    </h3>
                  </div>
                  <p className="text-xs text-white/95 leading-relaxed font-medium mt-1">
                    Remember hunting for a pen that actually writes, tearing the last page out of someone's notebook, and having that one suspicious friend doing math who always "magically" wins by 5 points? 🤨
                  </p>
                  <p className="text-xs font-black text-amber-100 mt-2">
                    Never again! ScoreSync turns every phone in the room into a synchronized live scoreboard with zero signup hassle.
                  </p>
                </div>

                {/* Where to Use Section */}
                <div className="space-y-2 pt-1">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4 text-indigo-600" />
                    <span>Games Where ScoreSync Is a Lifesaver:</span>
                  </h4>

                  {/* Game 1: Chor Chithiya / Raja Mantri */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-start gap-2.5">
                    <span className="text-lg">🕵️‍♂️</span>
                    <div>
                      <span className="font-bold text-xs text-[#1E1B4B] block">
                        Chor Chithiya / Raja Mantri Chor Sipahi
                      </span>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                        No more scribbling numbers on torn paper chits! Enter round points (Raja=1000, Mantri=800, Sipahi=500, Chor=0) and let ScoreSync rank the true King.
                      </p>
                    </div>
                  </div>

                  {/* Game 2: Uno & Card Games */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-start gap-2.5">
                    <span className="text-lg">🃏</span>
                    <div>
                      <span className="font-bold text-xs text-[#1E1B4B] block">
                        Uno &amp; Family Card Nights
                      </span>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                        Tally round-by-round points for friendly Uno or board-game nights. Switch to <strong>Lowest Score Wins</strong> mode for Uno and watch standings adjust instantly!
                      </p>
                    </div>
                  </div>

                  {/* Game 3: Tambola / Housie */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-start gap-2.5">
                    <span className="text-lg">🎟️</span>
                    <div>
                      <span className="font-bold text-xs text-[#1E1B4B] block">
                        Tambola & Housie Family Nights
                      </span>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                        Track winners of Early 5, Corners, Rows, and Full House without arguing over napkin paper math.
                      </p>
                    </div>
                  </div>

                  {/* Game 4: Board Games & Charades */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-start gap-2.5">
                    <span className="text-lg">🎲</span>
                    <div>
                      <span className="font-bold text-xs text-[#1E1B4B] block">
                        Scrabble, Catan, Trivia & Dumb Charades
                      </span>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                        Team vs Team points, Friday night Bollywood quizzes, Carrom tournaments, or darts battles.
                      </p>
                    </div>
                  </div>
                </div>

                {/* ScoreSync Superpowers */}
                <div className="bg-indigo-50/70 p-3.5 rounded-2xl border border-indigo-100 space-y-2 mt-2">
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>The ScoreSync Superpowers:</span>
                  </h4>
                  <ul className="text-[11px] text-slate-600 space-y-1.5 pl-1">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span><strong>Zero Math Arguments:</strong> Auto-calculates ties, ranks, and medals.</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span><strong>Zero Signup:</strong> Scan QR code and play in 3 seconds.</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span><strong>Live Sync:</strong> Every phone in the room jumps and celebrates together!</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span><strong>Two Ways to Score:</strong> Host enters all points, or each player enters their own score with Host approval!</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span><strong>Fair-Play & Live Voting:</strong> Agreed penalty rules and live room voting keep every round honest and fun.</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span><strong>Native PWA Experience:</strong> Tap &quot;Install App&quot; to add ScoreSync to your phone&apos;s home screen with zero browser bars!</span>
                    </li>
                  </ul>
                </div>
              </>
            )}

            {/* TAB 2: HOST PERSPECTIVE */}
            {activeTab === 'host' && (
              <>
                <div className="bg-indigo-50/60 p-3.5 rounded-2xl border border-indigo-100/80">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Crown className="w-4 h-4 text-indigo-600" />
                    <h3 className="font-bold text-xs text-indigo-950 uppercase tracking-wider">
                      The Host's Command Center
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    As the Host, you create the room, control the game pace, enter scores, and crown the winner.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <QrCode className="w-4 h-4 text-indigo-600" />
                    <span>1. Creating &amp; Choosing Score Mode</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Name your scoring room, pick <strong>Highest Score Wins</strong> or <strong>Lowest Score Wins</strong>, and choose who enters scores: <strong>Host Enters</strong> (classic mode) or <strong>Each Player Enters</strong> (everyone submits their own score with a 30s, 60s, 90s, or custom timer). Then share the QR code or 6-character Room Code.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Users className="w-4 h-4 text-indigo-600" />
                    <span>2. Room Lobby &amp; Penalty Voting Screen</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Wait for players to join in the <strong>Room Lobby</strong>, then tap <strong>&quot;Next: Penalty &amp; Multiplier Vote&quot;</strong>. On the voting screen, propose both a <strong>Penalty</strong> (even 0) and a <strong>Repeat Multiplier</strong> (1x, x2, x3, x4, or custom)—players cannot vote until you tap <strong>Propose</strong>, and you can tap <strong>Revoke</strong> anytime to edit. Once everyone (100%) votes and &gt;50% agree, <strong>&quot;Start Scoring ▶&quot;</strong> unlocks!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Clock className="w-4 h-4 text-indigo-600" />
                    <span>3. Live Game Timer &amp; Running Rounds</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    As soon as you start, a synced <strong>Live Game Timer</strong> runs on every screen. In Host mode, tap <strong>&quot;+ Add Round&quot;</strong>. In Player-Entry mode, tap <strong>&quot;Round Complete&quot;</strong> to open score entry on all phones—enter your own score, <strong>Approve</strong> or <strong>Decline</strong> players&apos; scores, and fill in any timed-out player&apos;s score (with or without penalty). <strong>&quot;Done&quot;</strong> unlocks once everyone is approved!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Gavel className="w-4 h-4 text-purple-600" />
                    <span>4. Editing Past Rounds &amp; Live Room Vote</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    In Player-Entry mode, editing a past round sends an <strong>Approval Request</strong> to that player. If they ignore it, tap <strong>&quot;Move Decision to Rest of Players&quot;</strong>; if they <strong>Decline</strong>, it automatically opens a <strong>Room Vote</strong>. You and that player don&apos;t vote—you, that player, and the Audience watch live <strong>Green/Red</strong> boxes. Once <strong>100%</strong> of other players vote, your <strong>Done</strong> button unlocks and applies the <strong>&gt;50% majority</strong> decision! If votes tie, tie-breakers pass to the <strong>Audience</strong> (if watching) or ScoreSync&apos;s <strong>3D Fate Coin</strong> (zero penalty on ties). Players can also <strong>Challenge 🚩</strong> your own score if suspicious.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                    <span>4. Anti-Chaos Admission Lock</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    While you are actively typing scores, new incoming players are placed in a gentle waiting queue so your inputs are never interrupted. As soon as you save the round, they are admitted automatically!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Dices className="w-4 h-4 text-orange-500" />
                    <span>5. Need to Leave Mid-Game? Pass the Crown</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    If you must leave an active game, tap <strong>"Exit"</strong>. You can either pick a new host manually or tap <strong>"Pick at Random 🎲"</strong> to let the system select the next host. The chosen player immediately receives full hosting powers!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span>6. Crowning the Winner & Next Games</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Tap <strong>&quot;End Match &amp; Show Winner&quot;</strong> to reveal final champion standings with confetti. Tap <strong>&quot;New Match&quot;</strong> to jump all connected friends straight back to the Room Lobby for match #2, or <strong>&quot;Home&quot;</strong> to safely conclude the night.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1.5">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Settings className="w-4 h-4 text-indigo-600" />
                    <span>7. Room Privacy & Admission Control</span>
                  </div>
                  <div className="text-[11px] text-slate-500 leading-relaxed pl-6 space-y-1">
                    <p>
                      <strong>How to Open:</strong> Tap the Settings gear icon (⚙️) in the top header of the Host Dashboard.
                    </p>
                    <p>
                      <strong>Two Master Switches:</strong><br />
                      • 🎮 <strong>Allow Players:</strong> Turn on/off whether new players can join the match and get scored.<br />
                      • 👀 <strong>Allow Viewers:</strong> Turn on/off whether audience can tune in as spectators.
                    </p>
                    <p>
                      <strong>What Happens When You Change Settings:</strong><br />
                      • 🟢 <strong>Both ON (Open):</strong> Anyone can choose to play or watch.<br />
                      • 🎮 <strong>Players Only:</strong> Spectator entry is blocked. Scanning the QR code goes straight to player name entry.<br />
                      • 👀 <strong>Audience Only:</strong> Player entry is closed. Scanning the QR code connects users as spectators.<br />
                      • 🔒 <strong>Lock Room (Both OFF):</strong> Complete privacy lock. The Room Code and QR Code are disabled on every connected phone (Host, Players, and Viewers), blocking all new entries.
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* TAB 3: PLAYER PERSPECTIVE */}
            {activeTab === 'player' && (
              <>
                <div className="bg-purple-50/60 p-3.5 rounded-2xl border border-purple-100/80">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Gamepad2 className="w-4 h-4 text-purple-600" />
                    <h3 className="font-bold text-xs text-purple-950 uppercase tracking-wider">
                      The Player's Experience
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Join seamlessly from your phone, watch live leaderboard sync, and compete for the top podium spot.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Smartphone className="w-4 h-4 text-indigo-600" />
                    <span>1. Instant Join (Zero Signup)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Enter the 6-character Room Code or use the built-in <strong>&quot;Scan QR Code&quot;</strong> camera scanner. Type your display name and you’re in. No accounts, passwords, or app downloads needed.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <span>2. Live Timer, Leaderboard &amp; Rounds</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    A synced <strong>Live Game Timer</strong> runs on every screen—even if you join 5 minutes late, your timer starts at 5 minutes! Switch between <strong>Overall</strong> totals and <strong>Rounds</strong> anytime.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Scale className="w-4 h-4 text-purple-600" />
                    <span>3. Entering Your Score &amp; Fair-Play Rules</span>
                  </div>
                  <div className="text-[11px] text-slate-500 leading-relaxed pl-6 space-y-1">
                    <p>• <strong>Before Starting:</strong> Vote on the Host&apos;s penalty &amp; repeat-multiplier rules (players joining mid-game skip voting).</p>
                    <p>• <strong>Each Round:</strong> When Host taps <strong>Round Complete</strong>, a score drawer slides up with a timer. Submit your score, or tap <strong>Revoke</strong> to fix it before Host approves! If your timer runs out, Host enters your score.</p>
                    <p>• <strong>Penalties:</strong> Declined scores trigger the agreed penalty on your next entry (subtracted in <em>Highest Wins</em>, added in <em>Lowest Wins</em>), and repeat offenses grow by the agreed multiplier.</p>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Gavel className="w-4 h-4 text-amber-500" />
                    <span>4. Score Edit Approvals &amp; Room Votes</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    If Host edits your past score, tap <strong>Approve</strong> or <strong>Decline</strong>. Declining automatically opens a <strong>Room Vote</strong> among the other players (100% must vote)—you, the Host, and the Audience watch live <strong>Green/Red</strong> vote boxes. If votes end in a <strong>tie</strong>, no penalty is applied: the <strong>Audience</strong> breaks the tie (if watching), or ScoreSync&apos;s <strong>3D Fate Coin</strong> decides! What if the <strong>Host</strong> enters a suspicious score? Tap <strong>Challenge 🚩</strong> on the Host&apos;s live score (or <strong>Flag 🚩</strong> in the Rounds tab)—players vote together (excluding the Host), and if &gt;50% agree the Host cheated, the Host faces the exact same penalty!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>3. Joining Mid-Game?</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Anyone can join an ongoing game via the top corner QR code. When looking back at rounds before you arrived, your card playfully shows <em>"You didn’t exist here! 👻"</em> while you start earning points from the current round onward.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <RotateCcw className="w-4 h-4 text-emerald-600" />
                    <span>4. Safe from Accidental Closes</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Swiped your browser away? Phone switched from Wi-Fi to cellular? Simply open the site again: ScoreSync automatically restores your ongoing game and live score without asking you to re-join!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>5. Leaving or Finishing</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    If you must drop out mid-game, tapping <strong>"Exit"</strong> gives a confirmation and scrubs your entry. When the game ends naturally, your final rank remains celebrated on the podium even if you tap <strong>"Home"</strong>.
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Lock className="w-4 h-4 text-amber-500" />
                    <span>6. What if Host Closed Player Entry?</span>
                  </div>
                  <div className="text-[11px] text-slate-500 leading-relaxed pl-6 space-y-1">
                    <p>• If the host turns off player admission, ScoreSync will not allow new players to join.</p>
                    <p>• If audience mode is open, you can still watch the live match as a viewer (👀).</p>
                    <p>• If the host locks the room completely, existing players continue playing with zero interruption, but no new players can join.</p>
                  </div>
                </div>
              </>
            )}

            {/* TAB 4: VIEWER GUIDE (SPECTATOR MODE) */}
            {activeTab === 'viewer' && (
              <>
                {/* Hero Audience Banner */}
                <div className="bg-gradient-to-br from-purple-600 via-indigo-600 to-violet-700 p-4 rounded-3xl text-white shadow-md shadow-indigo-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Eye className="w-5 h-5 text-indigo-200 stroke-[2.5]" />
                    <h3 className="font-black text-sm tracking-wide uppercase text-indigo-100">
                      Sit Back, Cheer & Spectate! 🍿👀
                    </h3>
                  </div>
                  <p className="text-xs text-white/95 leading-relaxed font-medium mt-1">
                    Not competing this round? Friends, family, and cheering squads can watch live scores, round notes, and final podium rankings in real-time from their own phones!
                  </p>
                </div>

                {/* Feature 1: Joining an Ongoing Game */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <QrCode className="w-4 h-4 text-purple-600" />
                    <span>1. Joining as Audience (Ongoing Games Only)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Audience entry is enabled for <strong>ongoing matches</strong>. Scan the host&apos;s QR code or enter the 6-character Room Code. When prompted, select <strong>&quot;Watch Live (Audience)&quot;</strong>. No player name is required and you instantly enter without waiting for host admission!
                  </p>
                </div>

                {/* Feature 2: What You Can See */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Layers className="w-4 h-4 text-purple-600" />
                    <span>2. What Can You See?</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    You have full view of player names, the active host, the synced <strong>Live Game Timer</strong> (matching the exact match duration even if you join late), live overall scores, round-by-round breakdown, historical notes, toast score alerts, and the final celebratory podium.
                  </p>
                </div>

                {/* Feature 3: Live Eye Counter */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Eye className="w-4 h-4 text-indigo-600 stroke-[2.5]" />
                    <span>3. Live Eye Counter (👁️)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    When you join, every screen in the room (Host, Players, and Viewers) silently displays the live eye icon and viewer count in the top bar so everyone knows how many spectators are watching!
                  </p>
                </div>

                {/* Feature 4: Phone Lock & Exit */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Smartphone className="w-4 h-4 text-amber-500" />
                    <span>4. Persistent Session & Clean Exit</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Your phone stays locked to the spectator session even if you refresh or switch apps. To stop watching, simply tap the <strong>"Exit"</strong> button in the top corner and confirm.
                  </p>
                </div>

                {/* Feature 5: Next Game Holding Screen */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Trophy className="w-4 h-4 text-emerald-600" />
                    <span>5. &quot;New Match&quot; Holding Screen</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    When the final leaderboard ends and the host taps <em>&quot;New Match&quot;</em>, players return to the Room Lobby, while viewers see a holding screen: <em>&quot;Match is not over yet, stay connected while next match starts&quot;</em>. The moment the host starts scoring the next match, your screen snaps right back to live scoring!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <Gavel className="w-4 h-4 text-amber-500" />
                    <span>6. Live Disputes, Tie-Breaker Votes &amp; Fate Coin 🪙</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed pl-6">
                    Whenever players hold a <strong>Room Dispute Vote</strong>, you can watch the live <strong>Green/Red</strong> vote counts in real time! If the players end in an exact <strong>tie</strong>, the Host can pass the verdict to the <strong>Audience Tie-Breaker</strong>—letting every connected viewer vote to decide the winner (with zero penalty)—or spin ScoreSync&apos;s <strong>3D Coin of Fate</strong> live on every screen!
                  </p>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                    <ShieldAlert className="w-4 h-4 text-purple-600" />
                    <span>7. Host Audience Permissions</span>
                  </div>
                  <div className="text-[11px] text-slate-500 leading-relaxed pl-6 space-y-1">
                    <p>• Audience access is controlled in real-time by the host.</p>
                    <p>• If the host sets <strong>Players Only</strong>, ScoreSync will not allow audience entry. You can join as a player (🎮) if player entry is open.</p>
                    <p>• If the host sets <strong>Viewers Only</strong>, scanning the QR code connects you directly as a spectator.</p>
                    <p>• If the host locks the room, existing connected viewers continue watching uninterrupted, but no new viewers can join.</p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="p-3 bg-slate-50 border-t border-slate-100 space-y-2">
            <button
              disabled={isFeedbackLocked}
              onClick={() => {
                if (isFeedbackLocked) return;
                onClose();
                setIsFeedbackOpen(true);
              }}
              className={`w-full py-2 px-3 rounded-xl font-bold text-[11px] border transition flex items-center justify-center gap-1.5 ${
                isFeedbackLocked
                  ? 'bg-neutral-200 text-neutral-500 border-neutral-300 grayscale opacity-60 cursor-not-allowed'
                  : 'bg-purple-100/70 text-purple-900 border-purple-200/80 active:scale-[0.98] cursor-pointer hover:bg-purple-200/70'
              }`}
            >
              <MessageSquare className={`w-3.5 h-3.5 ${isFeedbackLocked ? 'text-neutral-500' : 'text-purple-700'}`} />
              <span>
                {isFeedbackLocked
                  ? 'Feedback Paused for Maintenance'
                  : 'Have Feedback or Found a Bug? Let us know!'}
              </span>
            </button>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#4A10A8] via-[#7016E6] to-[#8625FF] text-white font-bold text-xs shadow-md shadow-purple-600/30 active:scale-[0.98] transition cursor-pointer"
            >
              Got it, let&apos;s start! 🚀
            </button>
          </div>

          <FeedbackModal
            isOpen={isFeedbackOpen}
            onClose={() => setIsFeedbackOpen(false)}
          />
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
