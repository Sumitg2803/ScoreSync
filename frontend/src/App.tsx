import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { CreateGameScreen } from './screens/CreateGameScreen';
import { GameCreatedScreen } from './screens/GameCreatedScreen';
import { JoinGameScreen } from './screens/JoinGameScreen';
import { WaitingRoomScreen } from './screens/WaitingRoomScreen';
import { PenaltyVotingScreen } from './screens/PenaltyVotingScreen';
import { HostDashboardScreen } from './screens/HostDashboardScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { ResultsScreen } from './screens/ResultsScreen';

import { HostRouletteOverlay } from './components/HostRouletteOverlay';
import { MaintenanceOverlay } from './components/MaintenanceOverlay';
import { PaymentThankYouModal } from './components/PaymentThankYouModal';
import { API_BASE } from './services/api';
import { useGameStore } from './store/useGameStore';

function useWebsiteVisitTracker() {
  useEffect(() => {
    const SID_KEY = 'scoresync_visit_sid';
    const QUALIFIED_KEY = 'scoresync_visit_qualified';
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid = `vis_${Math.random().toString(36).slice(2, 11)}${Date.now().toString(36)}`;
      sessionStorage.setItem(SID_KEY, sid);
    }

    let qualified = sessionStorage.getItem(QUALIFIED_KEY) === '1';
    let activeMs = 0;
    let lastTick = Date.now();
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

    const sendJson = (path: string) => {
      fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sid }),
        keepalive: true,
      }).catch(() => {});
    };

    const startHeartbeat = () => {
      if (heartbeatTimer) return;
      heartbeatTimer = setInterval(() => {
        if (document.visibilityState === 'visible') {
          sendJson('/api/analytics/visit/heartbeat');
        }
      }, 15000);
    };

    // Immediately mark device live (even 1s) & start 15s presence heartbeat
    if (document.visibilityState === 'visible') {
      sendJson('/api/analytics/visit/ping');
    }
    startHeartbeat();

    // Count only visible foreground time towards the 10-second History threshold
    const checkTimer = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTick;
      lastTick = now;

      if (qualified) return;
      if (document.visibilityState === 'visible') {
        activeMs += delta;
        if (activeMs >= 10000) {
          qualified = true;
          sessionStorage.setItem(QUALIFIED_KEY, '1');
          sendJson('/api/analytics/visit');
        }
      }
    }, 1000);

    const handleLeave = () => {
      try {
        const blob = new Blob([JSON.stringify({ session_id: sid })], { type: 'application/json' });
        navigator.sendBeacon(`${API_BASE}/api/analytics/visit/leave`, blob);
      } catch {
        // ignore unload errors
      }
    };

    window.addEventListener('pagehide', handleLeave);
    window.addEventListener('beforeunload', handleLeave);

    return () => {
      clearInterval(checkTimer);
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      window.removeEventListener('pagehide', handleLeave);
      window.removeEventListener('beforeunload', handleLeave);
    };
  }, []);
}

export function App() {
  useWebsiteVisitTracker();
  const fetchFestiveTheme = useGameStore((state) => state.fetchFestiveTheme);

  useEffect(() => {
    fetchFestiveTheme();
    const onFocus = () => fetchFestiveTheme();
    window.addEventListener('focus', onFocus);
    const interval = setInterval(fetchFestiveTheme, 60000);

    // Handle Cashfree mobile UPI redirect return (?tip_order=...)
    const params = new URLSearchParams(window.location.search);
    const tipOrder = params.get('tip_order');
    if (tipOrder) {
      params.delete('tip_order');
      const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', cleanUrl);
      fetch(`${API_BASE}/api/payments/verify-tip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: tipOrder }),
      })
        .then((r) => r.json())
        .then((res) => {
          if (res?.verified) {
            window.dispatchEvent(
              new CustomEvent('scoresync-tip-paid', {
                detail: { amountInr: res.amount_inr, supporterName: res.supporter_name },
              })
            );
          }
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(interval);
    };
  }, [fetchFestiveTheme]);

  return (
    <BrowserRouter>
      <MaintenanceOverlay />
      <HostRouletteOverlay />
      <PaymentThankYouModal />
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/create" element={<CreateGameScreen />} />
        <Route path="/game-created/:id" element={<GameCreatedScreen />} />
        <Route path="/join" element={<JoinGameScreen />} />
        <Route path="/join/:id" element={<JoinGameScreen />} />
        <Route path="/join-audience" element={<JoinGameScreen defaultMode="audience" />} />
        <Route path="/join-audience/:id" element={<JoinGameScreen defaultMode="audience" />} />
        <Route path="/lobby/:id" element={<WaitingRoomScreen />} />
        <Route path="/penalty-vote/:id" element={<PenaltyVotingScreen />} />
        <Route path="/host-dashboard/:id" element={<HostDashboardScreen />} />
        <Route path="/leaderboard/:id" element={<LeaderboardScreen />} />
        <Route path="/results/:id" element={<ResultsScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
