# ScoreSync 🏆

**Current Version:** `v2.13.8`  
Real-time, web-based score tracking and match management platform built for game nights, parties, family gatherings, and friendly tournaments — **zero login or signup required**.

> Replaces pen-and-paper scorekeeping with instant QR-based rooms, synchronized live leaderboards, anti-cheat voting, spectators, custom festival animations, and a dedicated Admin Portal.

---

## Table of Contents
- [Key Features](#key-features)
  - [Core Scoring Rooms & Roles](#core-scoring-rooms--roles)
  - [Fair-Play, Anti-Cheat & Dispute Resolution](#fair-play-anti-cheat--dispute-resolution)
  - [Timers, Sound FX & Live Interactivity](#timers-sound-fx--live-interactivity)
  - [Network Resilience & Responsive UI](#network-resilience--responsive-ui)
  - [Bespoke Festive Themes & Room Celebration Modes](#bespoke-festive-themes--room-celebration-modes)
  - [PWA, User Guide & Community Tools](#pwa-user-guide--community-tools)
  - [Companion Admin Portal](#companion-admin-portal)
- [Technology Stack](#technology-stack)
- [Complete File Structure](#complete-file-structure)
  - [Main App (`ScoreSync/`)](#main-app-scoresync)
  - [Companion Admin Portal (`admin/`)](#companion-admin-portal-admin)
- [API Endpoints Reference](#api-endpoints-reference)
- [WebSocket Channels](#websocket-channels)
- [Database Collections](#database-collections)
- [Environment Variables](#environment-variables)
- [Local Development Setup](#local-development-setup)
- [Deployment](#deployment)
- [Security & Privacy Notes](#security--privacy-notes)
- [Versioning Policy](#versioning-policy)

---

## Key Features

### Core Scoring Rooms & Roles
- **Zero Login / Signup Friction**: Create a scoring room instantly with a **Room / Match Name**, host name, scoring rule, and score entry mode — share via **QR Code**, **direct link**, or **6-character Room Code**.
- **Two Scoring Rules**:
  - **Highest Score Wins** (`highest_wins`)
  - **Lowest Score Wins** (`lowest_wins`)
- **Two Score Entry Modes**:
  - **Host Enters All Scores**: Fast centralized scoring where the host enters every player's round score.
  - **Each Player Enters Own Score**: Players submit their own scores privately within a configurable **Score Entry Time** (`30s`, `60s`, `90s`, or custom `10–600s`) before the host evaluates and reveals the round with a sparkle animation.
- **Role-Based Views**:
  - **Host**: Full room control (lobby, settings, voting proposals, round entry/evaluation, pause/resume, transfer host, close room).
  - **Player**: Live leaderboard, own-score drawer, voting overlays, sound toggle, and round info modal.
  - **Audience / Spectator**: Live read-only standings, real-time dispute vote counts (with color coding), round evaluation banners, emoji reactions, and an Audience Holding Screen while waiting for a match to start.
- **In-App QR Scanner**: Opens directly to the **back camera** by default; scanning a QR code directly prompts **Join as Player** or **Watch Live (Audience)** when both are allowed (even while the room is still in the Lobby).
- **Room Access Privacy Controls**: Host can independently toggle **Allow Players** and **Allow Audience** inside Host Settings. Locking both hides the Room Code and disables new entries across all connected devices.
- **Admission Lock & Round Revoke**: While scores are being entered or edited, admission safely locks. If the host accidentally taps Round Complete, a corner close (`✕`) control cancels and revokes entry immediately across all player and audience screens.
- **Host Transfer & Host Roulette**: Host can directly hand off hosting rights to another player or trigger an animated **Host Roulette** wheel to randomly pick the next host.
- **Play Again / New Match & Safe Cleanup**: `New Match` resets everyone back to the lobby together; inactive rooms are auto-archived to analytics and cleaned up by a background task.

### Fair-Play, Anti-Cheat & Dispute Resolution
- **Dedicated Penalty & Repeat-Cheat Multiplier Voting Screen** (`/penalty-vote/:id`):
  - Separate from the Room Lobby.
  - Custom input fields appear **only** when the **Custom** option is selected.
  - Host selects **both** Penalty Points and Repeat Multiplier and taps **Propose** to lock values and open voting.
  - While proposed, values cannot be changed unless the host taps **Revoke** (which locks voting until re-proposed).
  - Requires **100% player participation** and a **>50% majority** before **Start Scoring** unlocks.
- **Historical Round Edit Disputes**:
  - If the host attempts to edit a past round score, the affected player must approve or decline.
  - Declined edits escalate to a **room-wide vote** (100% participation, >50% majority) with live colored vote counts visible to **Host, Players, and Audience**.
- **Audience Tie-Breaker & 3D Fair Coin Toss (`CoinToss3D`)**:
  - If a dispute vote ties:
    - When spectators are present, the host can pass the decision to an **Audience Tie-Breaker Vote**.
    - When no audience is present, the decision falls back to a **physics-inspired 3D Coin Toss** synced across all screens (ScoreSync logo + `{Host Name} Host` vs `{Player Name}`). Host triggers **Toss** (5-second fast spin); no penalty is applied on a tie-break result.
- **Host Accountability (Anti-Cheat for the Host)**:
  - Players can challenge the host's **live round score** or **historical round score**, triggering a fair room-wide vote. If challengers win, even the host receives the cheat penalty.

### Timers, Sound FX & Live Interactivity
- **Dual Timers**:
  - **Total Match Timer** displayed cleanly in the top navigation bar.
  - **Current Round Timer** (resets to `00:00` every round) shown inside **Host Settings** (for Host) and the **`i` Info Modal** (for Players & Audience).
- **Host Pause / Resume Match**: Freezes both match and round timers and disables round/match completion buttons across all devices, displaying a paused banner to everyone including the audience.
- **Round Time Breakdown Table**: Every round stores its duration (`duration_seconds`), displayed in the Results screen below Final Standings alongside Total Match Time for all roles.
- **Countdown Warnings, Nudge Bell & Sound FX**:
  - Toggleable sound effects and vibration for countdown warnings (timer turns red at `15s` with bell, second bell at `5s`), round sparkle reveal, penalty hits, reaction pops, and winner victory fanfare.
  - **Host "Nudge!" Bell**: Tap the bell next to a slow player in own-score mode to flash a playful alert with chime on their screen.
- **Floating Emoji Reactions & Honors/Badges**: Live synced reactions dock on screens plus automated post-match awards (`GameBadgesSection`) and confetti (`canvas-confetti`).

### Network Resilience & Responsive UI
- **Offline / Weak-Internet Command Queue**: Key player and host scoring actions queue locally if connectivity drops and automatically flush once connection returns.
- **Live Signal Strength Badge (`ConnectionSignalBadge`)**: Real-time latency range indicator (Green = strong, Yellow = weak, Red = offline/too slow) with queued command count (`Q`) on every screen for Host, Players, and Audience.
- **Adaptive Top Navigation Bar**:
  - **Host**: `Settings (⚙️) → Match Timer → QR Icon → Eye Count → Signal → Exit`
  - **Player & Audience**: `Info (i) → Match Timer → QR Icon → Eye Count → Signal → Exit`
  - QR chip shows **icon only** in the top bar (tapping opens full Room Code + QR during live matches; Lobby icon shows QR-only modal).
  - **Centered Modals**: `HostSettingsModal` and `RoundInfoButton` open centered so nothing ever clips off narrow mobile screens.
  - **Room Title**: Prominently displayed below the top navigation bar on every room screen.

### Bespoke Festive Themes & Room Celebration Modes
- **Zero Greeting Banners**: Festivals are communicated purely through unmistakable custom SVG/Canvas visual identity and motion across **every screen** of the app (via `MobileContainer` + `FestiveSceneRenderer`).
- **15 Global Festivals & Events** (controlled live from the Admin Portal's **Festive Theme** tab):
  1. **New Year (`2027`)** — Bright champagne-ivory theme with hanging swinging `2 0 2 7` foil digits, animated `2026` → eraser wipe → `2027` reveal, party bunting, clinking champagne glasses, party popper, confetti & colorful fireworks.
  2. **Makar Sankranti / Lohri / Pongal** — Bright sky-white canvas with detailed diamond kites, wooden cross-spars, *manjha* strings & *charkhi* spool.
  3. **Republic / Independence Day (Tricolor Pride)** — Rotating 24-spoke Ashoka Chakra watermark & billowing saffron/white/green silk ribbons.
  4. **Valentine's Day** — Hanging heart garland, corner rose blooms & glossy rising hearts.
  5. **Maha Shivratri** — Clean symmetrical glowing **Trishul & tied Damru**, crescent moon & calm cosmic halo.
  6. **Holi** — Crisp white canvas with organic **gulal paint splatters** popping, spraying droplets & dripping down the edges.
  7. **Maharashtra Day** — Realistic **wind-rippling *Bhagwa Zenda*** (animated SVG cloth wave + silk folds), Sahyadri / Maratha fort silhouette with waving bastion flags, *Wagh Nakh* emblem & marigold petals.
  8. **Navratri / Durga Puja** — Clacking **Dandiya sticks** with hit glints, rotating Garba mandala & hanging brass bells.
  9. **Raksha Bandhan** — Ornate corner **Rakhis** with braided red-gold threads & swaying *latkan* tassels.
  10. **Janmashtami** — Iridescent **peacock feather**, swaying *Dahi Handi* pot & golden *Bansuri* flute with rising musical notes.
  11. **Ganesh Chaturthi** — Live **SVG stroke-drawing animation of Lord Ganesha** with marigold/mango-leaf *Toran* garland.
  12. **Halloween** — Corner cobweb with sliding spider, flapping bats across a full moon & flickering Jack-o'-Lanterns.
  13. **Diwali** — Glowing earthenware **Diyas**, twinkling fairy-light *jhalar*, hanging *kandil* lantern & rotating *Rangoli*.
  14. **Christmas** — Pine-branch bauble garlands, 6-point crystalline snowflakes, snow horizon with pines & Santa sleigh silhouette.
  15. **Cricket / Sports Fever** — Floodlight towers with sweeping beams, golden trophy watermark, wooden cricket bat, stumps & bails, spinning leather ball & crowd flashes.
- **2 Host Room-Only Celebration Themes** (inside Host Settings `⚙️`, accessible from Room Lobby & Host Dashboard):
  - **🎂 Birthday** — Party bunting flags, rising balloons & frosted cake with flickering candles.
  - **🥳 Party Mode** — Spinning faceted mirror **Disco Ball**, sweeping neon laser beams & pulsing audio equalizer bars.
  - Overrides any active global festival theme **only inside that room** for Host, Players, and Audience; automatically reverts when leaving/closing the room.
- **Dark-Theme Text Contrast Safety**: `data-festive-dark="true"` rules in `index.css` automatically keep headings, labels, and back icons bright and readable on dark festive themes while preserving crisp dark ink inside white/light cards, inputs, and buttons.

### PWA, User Guide & Community Tools
- **Installable PWA**: Custom manifest (`manifest.webmanifest` / `manifest.json`), icons, service worker (`sw.js`), and **Add to Home Screen** install guidance modal for Android & iOS.
- **Interactive User Guide (`UserGuideModal`)**: Covers room creation, own-score mode, anti-cheat rules, audience tie-breaker, and coin toss.
- **Announcements Modal**: Live bell icon on Home Page with periodic attention ring; supports WhatsApp-style `*bold*` and `_italic_` markdown formatting.
- **Feedback & Problem Reports**: Built-in footer modal allowing users to submit feedback or bug reports directly into MongoDB.
- **Performance**: Render-blocking third-party payment script removed from `index.html` for fast mobile boot.

### Companion Admin Portal
Hosted separately (e.g., Vercel) connecting to `/api/admin/*` endpoints with Bearer token auth:
- **Overview & Live Metrics**: MongoDB latency, Atlas free-tier storage usage (`512 MB` gauge), connected devices, **Website Visits Live** (≥1s presence), **Website Visits History** (≥10s engaged sessions), **Games Created**, **Players Joined**, **Rounds Scored**, and interactive charts (`1h`, `24h`, `1w`, `1m`, `1y`, `all`).
- **Active Games & Active Game History**:
  - Live active rooms grid with socket count, force-close, and room-specific broadcast alerts.
  - Toggle button to **Active Game History** showing full match table with **individual delete (red dustbin icon)** and a **10-second Undo toast** (with Undo & instant-commit cross `✕` button).
- **Database & Storage**: Purge old completed matches (`7`, `30`, `90` days), **Custom Duration** date-range purge, and **Delete All** full reset.
- **User Feedback & Problem Reports**: Filter, review, update status (`new` / `reviewed` / `resolved`), and delete.
- **Maintenance & Test Mode**:
  - Toggle full maintenance, disable games, disable feedback, or schedule timed maintenance windows.
  - **Testing Mode toggle**: While ON, `Website Visits Live` still updates in real time (even for 1s), `Website Visits History` pauses, active test games appear in Overview cards and Active Games normally, **never** get saved to Active Game History, and automatically drop out of Overview counts once ended/closed.
- **Festive Theme**: Live selector grid for all 15 global festivals + Default (Off) with real-time WebSocket push to all connected users.
- **Announcements & Global Alerts**: Publish/delete announcements and send instant room/global broadcast banners.
- **Security & Audit**: Admin password change, failed-IP lockout tracking, and timestamped audit log viewer.

---

## Technology Stack

### Main Application (`ScoreSync/`)
- **Frontend**: React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, React Router v7, Zustand v5, TanStack Query v5, Framer Motion v12, Lucide React, `html5-qrcode`, `qrcode.react`, `canvas-confetti`.
- **Backend**: Python 3.11+, FastAPI `0.115.8`, Uvicorn `0.34.0`, Motor `3.7.0`, PyMongo `4.11.1`, Pydantic `2.10.6`, `python-dotenv`, `websockets`.
- **Database**: MongoDB Atlas (512 MB Free Tier compatible).
- **Deployment**: Render (single unified Web Service serving built React SPA + REST API + WebSockets) + UptimeRobot ping.

### Companion Admin Portal (`admin/`)
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide React.
- **Deployment**: Vercel (static SPA pointing to the Render backend API).

---

## Complete File Structure

### Main App (`ScoreSync/`)

```text
ScoreSync/
├── .gitignore                        # Excludes .env, node_modules, dist, __pycache__, secrets
├── .python-version                   # Pins Python version for Render builds
├── package.json                      # Root monorepo build & start scripts for Render
├── README.md                         # Project documentation (this file)
├── Images/
│   └── ScoreSync Logo.png            # Source brand logo asset
│
├── backend/
│   ├── main.py                       # FastAPI app, REST APIs, WebSocket manager, background
│   │                                 # auto-cleanup/archiver, admin auth & static SPA server
│   ├── database.py                   # Async Motor MongoDB client & collection helper
│   ├── models.py                     # Pydantic schemas (Game, Player, Round, Audit, Requests,
│   │                                 # FestiveThemeRequest, UpdateRoomThemeRequest, etc.)
│   ├── scoring.py                    # Leaderboard calculation, ranking & tie-break logic
│   └── requirements.txt              # Python dependency list
│
└── frontend/
    ├── index.html                    # HTML shell, PWA meta tags & deferred install prompt hook
    ├── package.json                  # Frontend dependencies & app version (v2.13.8)
    ├── package-lock.json             # Locked npm dependency tree
    ├── tsconfig.json                 # TypeScript root config
    ├── tsconfig.app.json             # App TypeScript compiler config
    ├── tsconfig.node.json            # Vite/Node TypeScript config
    ├── vite.config.ts                # Vite bundler configuration
    ├── .oxlintrc.json                # Linter configuration
    ├── .gitignore                    # Frontend-specific ignores
    ├── README.md                     # Vite template readme
    │
    ├── public/                       # Static assets served at web root
    │   ├── logo.png                  # Official ScoreSync logo
    │   ├── favicon.png / favicon.svg # Browser tab icons
    │   ├── apple-touch-icon.png      # iOS home screen icon
    │   ├── pwa-192x192.png           # Standard PWA icon (192px)
    │   ├── pwa-512x512.png           # Standard PWA icon (512px)
    │   ├── maskable-icon-512x512.png # Maskable adaptive Android icon
    │   ├── icons.svg                 # SVG icon sprite
    │   ├── manifest.json             # Web app manifest (legacy compat)
    │   ├── manifest.webmanifest      # Standard PWA manifest
    │   └── sw.js                     # Service worker for PWA installability
    │
    └── src/
        ├── main.tsx                  # React root mount & service worker registration
        ├── App.tsx                   # React Router routes, visit tracker & festive theme sync
        ├── App.css                   # Legacy component styles
        ├── index.css                 # Tailwind v4 import, scrollbars, bespoke festival
        │                             # keyframes & global dark-theme contrast rules
        │
        ├── assets/                   # Bundled template assets (hero.png, react.svg, vite.svg)
        │
        ├── types/
        │   └── game.ts               # TypeScript types (GameState, Player, Round, PenaltyConfig,
        │                             # ActiveRoundEntry, EditDispute, HostChallenge, etc.)
        │
        ├── services/
        │   └── api.ts                # REST API wrapper, WS_BASE resolver & persistent device token
        │
        ├── store/
        │   └── useGameStore.ts       # Zustand store with persistence, WebSocket lifecycle,
        │                             # heartbeat/latency tracking, offline command queue,
        │                             # festive theme & room theme actions
        │
        ├── utils/
        │   ├── badgeCalculations.ts  # Post-match fun awards & honors computation
        │   ├── festiveThemes.ts      # Palette & transition config for all 15 festivals,
        │   │                         # Birthday, Party & Default themes
        │   └── soundEffects.ts       # Web Audio API synth chimes, bells, penalty & victory FX
        │
        ├── screens/
        │   ├── WelcomeScreen.tsx     # Home Page (CTA buttons, Announcements bell, User Guide,
        │   │                         # PWA install button, version badge)
        │   ├── CreateGameScreen.tsx  # Room creation (name, rule, entry mode, score entry timer)
        │   ├── GameCreatedScreen.tsx # Post-create QR code, Room Code & Share Link screen
        │   ├── JoinGameScreen.tsx    # Join as Player / Audience, QR scanner & mode prompt
        │   ├── WaitingRoomScreen.tsx # Room Lobby (connected players, QR icon, host settings)
        │   ├── PenaltyVotingScreen.tsx # Dedicated penalty & repeat-cheat multiplier vote screen
        │   ├── HostDashboardScreen.tsx # Host live control bar, circular score progress, rankings,
        │   │                           # round entry/edit sheets & room history
        │   ├── LeaderboardScreen.tsx # Player & Audience live view + Audience Holding Screen
        │   └── ResultsScreen.tsx     # Final podium, badges, confetti & Round Time Breakdown table
        │
        └── components/
            ├── MobileContainer.tsx   # Shared mobile-first frame on every screen; renders
            │                         # active FestiveSceneRenderer, dark-theme flag & footer
            ├── AddRoundSheet.tsx     # Host drawer for entering round scores
            ├── EditRoundSheet.tsx    # Host drawer for editing historical rounds (starts dispute)
            ├── PlayerScoreDrawer.tsx # Player own-score submission/revoke drawer with countdown
            ├── PlayerRoundEvaluationPanel.tsx # Host review panel (approve/decline/nudge/timeout)
            ├── RoundSparkleOverlay.tsx # Animated celebration reveal after saving a round
            ├── EditDisputeOverlay.tsx  # Player response, room vote & audience tie-break UI
            ├── HostChallengeOverlay.tsx # Challenge host live/historical score & vote overlay
            ├── CoinToss3D.tsx        # Fair physics-based 3D coin flip overlay for tie-breaks
            ├── HostRouletteOverlay.tsx # Animated random host selection roulette wheel
            ├── HostSettingsModal.tsx # Centered Host modal: Allow Players/Audience, Sound FX,
            │                         # Birthday/Party room themes, Round Timer & Pause/Resume
            ├── RoundInfoButton.tsx   # Player/Audience "i" button opening centered info modal
            │                         # (Round Timer, entry status, penalty rules & Sound FX)
            ├── GameTimerBadge.tsx    # Live elapsed match timer & mm:ss formatting helpers
            ├── ConnectionSignalBadge.tsx # Green/Yellow/Red latency indicator + queued count
            ├── SoundToggleButton.tsx # Standalone mute/unmute FX toggle (used on Results/etc.)
            ├── GameCodeModal.tsx     # Modal displaying Room Code + QR (supports qrOnly mode)
            ├── QrScannerModal.tsx    # Back-camera-default in-app QR scanner (`html5-qrcode`)
            ├── TransferHostModal.tsx # Direct host transfer or trigger Host Roulette modal
            ├── CancelGameModal.tsx   # Close Room / Leave Room confirmation dialog
            ├── CompleteGameModal.tsx # End Match & Show Winner confirmation dialog
            ├── ExitConfirmModal.tsx  # Player / Spectator exit confirmation dialog
            ├── MaintenanceOverlay.tsx # Full/partial maintenance & scheduled countdown overlay
            ├── AnnouncementsModal.tsx # Announcements viewer supporting *bold* & _italic_
            ├── UserGuideModal.tsx    # Complete How to Use guide modal
            ├── InstallPwaModal.tsx   # Android & iOS Add to Home Screen guide + install hook
            ├── FeedbackModal.tsx     # User feedback & bug report submission modal
            ├── SupportCoffeeModal.tsx # Optional support modal (currently inactive in UI)
            ├── GameBadgesSection.tsx # Post-game award pills renderer
            ├── EmojiReactions.tsx    # Floating reaction canvas & emoji dock
            ├── ToastContainer.tsx    # Animated toast notifications stack
            ├── Avatar.tsx            # Color-coded player initials avatar component
            ├── Illustrations.tsx     # Custom Trophy & controller SVG illustrations
            │
            └── festive/              # 17 bespoke per-festival SVG/Canvas scene components
                ├── FestiveSceneRenderer.tsx  # Switches active theme ID to its unique scene
                ├── NewYearScene.tsx          # Light champagne, 2027 digits, eraser wipe, fireworks
                ├── MakarSankrantiScene.tsx   # Kites, cross-spars, manjha strings & charkhi
                ├── TricolorScene.tsx         # Ashoka Chakra watermark & tricolor silk waves
                ├── ValentinesScene.tsx       # Heart garland, rose blooms & rising hearts
                ├── MahaShivratriScene.tsx    # Symmetrical Trishul, tied Damru & crescent moon
                ├── HoliScene.tsx             # Organic animated gulal paint splatters & drips
                ├── MaharashtraDayScene.tsx   # Wind-rippling Bhagwa Zenda, fort & Wagh Nakh
                ├── NavratriScene.tsx         # Clacking Dandiya sticks, mandala & brass bells
                ├── RakshaBandhanScene.tsx    # Ornate corner Rakhis & swaying latkan tassels
                ├── JanmashtamiScene.tsx      # Peacock feather, Dahi Handi & Bansuri flute
                ├── GaneshChaturthiScene.tsx  # Live stroke-drawn Ganesha & marigold Toran
                ├── HalloweenScene.tsx        # Cobweb spider, bats, full moon & Jack-o'-Lanterns
                ├── DiwaliScene.tsx           # Flickering Diyas, jhalar, kandil & Rangoli
                ├── ChristmasScene.tsx        # Pine garlands, 6-pt snow & Santa sleigh
                ├── CricketFeverScene.tsx     # Floodlights, trophy, bat, stumps & spinning ball
                ├── BirthdayScene.tsx         # Bunting, balloons & candle-lit birthday cake
                └── PartyScene.tsx            # Faceted Disco Ball, lasers & audio equalizer
```

### Companion Admin Portal (`admin/`)

```text
admin/
├── .env / .env.example               # Frontend API base URL config (no secrets committed)
├── .gitignore                        # Excludes node_modules, dist, local env
├── index.html                        # Admin portal HTML shell
├── package.json                      # Admin dependencies & Vite scripts
├── package-lock.json                 # Locked npm dependencies
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts                    # Vite build config
├── public/
│   ├── favicon.png                   # Admin favicon
│   └── logo.png                      # ScoreSync logo
└── src/
    ├── main.tsx                      # Entry point
    ├── App.tsx                       # Auth gate, WebSocket live updates & tab switcher
    ├── index.css                     # Tailwind v4 admin dark-theme styles
    ├── services/
    │   └── adminApi.ts               # Authenticated Bearer API helper for all admin routes
    ├── types/
    │   └── admin.ts                  # Admin TypeScript interfaces
    └── components/
        ├── LoginScreen.tsx           # Admin login screen
        ├── Navbar.tsx                # Top bar with live status, refresh & logout
        ├── Sidebar.tsx               # Navigation sidebar (Overview, Active Games, Storage,
        │                             # Feedback, Reports, Maintenance & Test Mode,
        │                             # Festive Theme, Announcements, Security)
        └── tabs/
            ├── OverviewTab.tsx       # Metrics cards, latency, storage, visits & charts
            ├── ActiveGamesTab.tsx    # Live rooms grid + Active Game History table with
            │                         # individual red dustbin delete & 10s Undo toast
            ├── StorageTab.tsx        # 512MB quota breakdown, preset/custom/full purge tools
            ├── FeedbackTab.tsx       # Feedback & Problem Reports inbox and status triage
            ├── MaintenanceTab.tsx    # Maintenance toggles, scheduler & Testing Mode switch
            ├── FestiveThemeTab.tsx   # Visual grid of 15 global festivals + Default (Off)
            ├── AnnouncementsTab.tsx  # Publish/delete announcements & live broadcast alerts
            └── SecurityTab.tsx       # Password change, lockout stats & audit logs table
```

---

## API Endpoints Reference

### Game & Room Lifecycle
- `POST /api/games/create` — Create a new scoring room (auto-tags `is_test` if Testing Mode is active)
- `GET /api/games/{game_id}` — Fetch room state (respects privacy locks)
- `POST /api/games/{game_id}/join` — Join room as a player
- `POST /api/games/{game_id}/join-spectator` — Join room as live audience
- `POST /api/games/{game_id}/leave-spectator` — Exit spectator mode
- `POST /api/games/{game_id}/leave` — Leave room as a player
- `POST /api/games/{game_id}/access-settings` — Host toggles `allow_players` / `allow_viewers`
- `POST /api/games/{game_id}/room-theme` — Host sets room-only theme (`none` | `birthday` | `party`)
- `POST /api/games/{game_id}/lock-admission` — Toggle mid-entry admission lock
- `POST /api/games/{game_id}/start-host-roulette` — Trigger random host roulette
- `POST /api/games/{game_id}/transfer-host` — Hand off host authority
- `POST /api/games/{game_id}/start` — Start scoring
- `POST /api/games/{game_id}/toggle-pause` — Pause or resume match & timers
- `POST /api/games/{game_id}/complete` — Finish match & show winner
- `POST /api/games/{game_id}/play-again` — Reset room back to lobby for a new match
- `POST /api/games/{game_id}/reset` — Close & delete room

### Penalty Voting & Own-Score Mode
- `POST /api/games/{game_id}/round-timer` — Update score entry time limit
- `POST /api/games/{game_id}/open-penalty-voting` — Transition lobby to voting screen
- `POST /api/games/{game_id}/propose-penalty` — Lock penalty points + multiplier and open vote
- `POST /api/games/{game_id}/revoke-penalty` — Revoke proposal so host can modify values
- `POST /api/games/{game_id}/vote-penalty` — Submit player vote (100% participation required)
- `POST /api/games/{game_id}/rounds/open-entry` — Start own-score entry round
- `POST /api/games/{game_id}/rounds/cancel-entry` — Cancel/revoke active round entry
- `GET  /api/games/{game_id}/my-cheat-status` — Fetch player's repeat-cheat status
- `POST /api/games/{game_id}/rounds/submit-score` — Player submits own round score
- `POST /api/games/{game_id}/rounds/revoke-score` — Player retracts submitted score
- `POST /api/games/{game_id}/rounds/review-score` — Host approves or declines a player score
- `POST /api/games/{game_id}/rounds/nudge` — Send playful nudge bell alert to slow player
- `POST /api/games/{game_id}/rounds/host-fill-timeout` — Host enters score for timed-out player
- `POST /api/games/{game_id}/rounds/finalize` — Save round & trigger sparkle reveal

### Rounds, Disputes & Host Challenges
- `POST /api/games/{game_id}/rounds` — Host adds a round directly
- `PUT  /api/games/{game_id}/rounds/{round_number}` — Host edits a past round (initiates dispute if needed)
- `POST /api/games/{game_id}/rounds/edit-respond` — Target player approves or declines edit
- `POST /api/games/{game_id}/rounds/edit-escalate` — Escalate declined edit to room vote
- `POST /api/games/{game_id}/rounds/edit-vote` — Player votes on edit dispute
- `POST /api/games/{game_id}/rounds/edit-finalize` — Finalize room dispute vote
- `POST /api/games/{game_id}/rounds/edit-pass-audience` — Pass tied vote to audience tie-breaker
- `POST /api/games/{game_id}/rounds/edit-audience-vote` — Audience member casts tie-breaker vote
- `POST /api/games/{game_id}/rounds/edit-audience-finalize` — Finalize audience tie-breaker
- `POST /api/games/{game_id}/rounds/edit-start-coin` — Initialize 3D Coin Toss on tie
- `POST /api/games/{game_id}/rounds/edit-toss-coin` — Host spins coin (5s synced spin)
- `POST /api/games/{game_id}/rounds/edit-apply-coin` — Apply fair coin result (no penalty)
- `POST /api/games/{game_id}/rounds/challenge-host` — Challenge host live round score
- `POST /api/games/{game_id}/rounds/{round_number}/challenge-host-history` — Challenge host past round score
- `POST /api/games/{game_id}/rounds/host-challenge-vote` — Room votes on host challenge
- `POST /api/games/{game_id}/rounds/host-challenge-finalize` — Resolve host challenge

### Public, Themes & Analytics
- `GET  /api/announcements` — Public active announcements
- `GET  /api/maintenance/status` — Public maintenance flags & schedule
- `GET  /api/festive-theme` — Currently active global festive theme ID
- `POST /api/feedback` — Submit feedback or problem report
- `POST /api/analytics/visit/ping` — Mark visitor live immediately (1s presence)
- `POST /api/analytics/visit/heartbeat` — Refresh live presence heartbeat
- `POST /api/analytics/visit/leave` — Clear live presence on tab close
- `POST /api/analytics/visit` — Record engaged visit (≥10s; skipped in Testing Mode)

### Admin Endpoints *(Authenticated via Bearer Token)*
- `POST /api/admin/login` | `GET /api/admin/verify` | `POST /api/admin/logout` | `POST /api/admin/change-password`
- `GET  /api/admin/system/metrics` — DB latency, storage, live visitors, room counts & testing flag
- `GET  /api/admin/analytics` — Time-windowed games, players, rounds, visits & chart buckets
- `GET  /api/admin/games/active` — Live rooms list (includes test games while active)
- `DELETE /api/admin/games/{game_id}` — Force-terminate active room
- `POST /api/admin/games/{game_id}/broadcast` — Broadcast message to one room
- `GET  /api/admin/games/history` — Persistent match history (excludes test games)
- `DELETE /api/admin/games/history/{game_id}` — Delete individual history record
- `POST /api/admin/storage/purge` — Purge stale, older-than-N-days, custom date range, or Delete All
- `GET / PATCH / DELETE /api/admin/feedbacks` — Manage feedback & bug reports
- `GET / POST / DELETE /api/admin/announcements` — Manage announcements
- `GET / POST / DELETE /api/admin/maintenance` — Maintenance flags & scheduled windows
- `GET / POST /api/admin/testing-mode` — Toggle Testing Mode
- `GET / POST /api/admin/festive-theme` — Get or activate global festive theme
- `POST /api/admin/broadcast` — Broadcast global live banner
- `GET  /api/admin/security/audit` — View audit logs & IP lockout stats

---

## WebSocket Channels
- `/ws/{game_id}` — Real-time room updates (`SYNC_STATE`, `PLAYER_JOINED`, `PLAYER_LEFT`, `ROUND_ADDED`, `ROUND_UPDATED`, `ROOM_THEME_UPDATED`, `FESTIVE_THEME_UPDATED`, `ACCESS_SETTINGS_CHANGED`, `PLAYER_NUDGED`, `SCORE_DECLINED`, `ROUND_ENTRY_CANCELLED`, `ROUND_COMPLETED_CELEBRATION`, `EDIT_DISPUTE_RESOLVED`, `HOST_CHALLENGE_RESOLVED`, `EMOJI_REACTION`, `SPECTATOR_COUNT_CHANGED`, `GAME_TERMINATED`, etc.).
- `/ws/system` — Public live system broadcasts (maintenance updates, announcements, global alerts, festive theme changes).
- `/ws/admin` — Authenticated live snapshots pushed to the Admin Portal.

---

## Database Collections
- `games` — Active and recently completed rooms (including `is_test` and `room_theme` flags).
- `match_history` — Lightweight archived match summaries for analytics & Active Game History (never stores `is_test: true` games).
- `site_visits` — Engaged visits (≥10s foreground time; paused during Testing Mode).
- `live_presence` — Short-TTL active device presence heartbeats for Website Visits Live.
- `system_config` — Single-document global settings (`maintenance`, `testing_mode`, `festive_theme`, admin credentials hash).
- `feedbacks` — User feedback & problem reports.
- `announcements` — Published announcements.
- `admin_audit_logs` — Timestamped trail of administrative actions.

---

## Environment Variables

> **Never commit real `.env` files, database URIs, passwords, or keys to Git.**

### Backend (`ScoreSync/backend/.env`)
```env
MONGODB_URI=<your-mongodb-atlas-connection-string>
DATABASE_NAME=scoresync
# Optional (only if re-enabling voluntary support payments):
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

### Admin Portal (`admin/.env`)
See `admin/.env.example` for the backend API & WebSocket base URL variables (e.g., `VITE_API_BASE_URL`).

---

## Local Development Setup

### Prerequisites
- **Node.js** `v18+`
- **Python** `v3.10+`
- **MongoDB Atlas** cluster (or local MongoDB instance)

### 1. Run ScoreSync (Unified Backend + Built Frontend)
```bash
# Install & build frontend
cd ScoreSync/frontend
npm install
npm run build
cd ..

# Install backend dependencies
pip install -r backend/requirements.txt

# Configure ScoreSync/backend/.env with MONGODB_URI and DATABASE_NAME, then run:
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
- Local browser: `http://localhost:8000`
- Mobile on same Wi-Fi: `http://<your-local-ip>:8000`

### 2. Run Companion Admin Portal *(Optional)*
```bash
cd admin
npm install
npm run dev
```

---

## Deployment

- **Main App (Render — Single Web Service)**:
  - **Build Command**: `npm --prefix frontend install && npm --prefix frontend run build && pip install -r backend/requirements.txt`
  - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
  - **Required Env Vars**: `MONGODB_URI`, `DATABASE_NAME`
  - **Keep-Awake**: Configure an external monitor (e.g. UptimeRobot) to ping your Render service URL every 5–10 minutes.
- **Admin Portal (Vercel)**:
  - Deploy `admin/` as a Vite static project configured to point to your deployed Render backend URL.

---

## Security & Privacy Notes
- No user accounts, emails, phone numbers, or passwords are collected from players.
- Host-only actions require a cryptographically generated `host_token` validated server-side (`hmac.compare_digest`).
- Admin endpoints require a verified Bearer session token and enforce IP rate-limiting / lockouts with full audit logging.
- Sensitive secrets and credentials are strictly excluded via `.gitignore` and injected only through hosting environment variables.

---

## Versioning Policy
ScoreSync follows a strict **monotonic non-resetting `X.Y.Z`** version format:
- `X` — Major architectural overhauls
- `Y` — New features
- `Z` — Fixes, UI layout improvements & polish
- **Never backward**: Once any digit (`X`, `Y`, or `Z`) increases, none of the other digits reset to `0` (e.g. `v2.11.7` → `v2.12.7` → `v2.12.8` → `v2.13.8`).
