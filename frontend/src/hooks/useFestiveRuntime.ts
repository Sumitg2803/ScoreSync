import { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getFestiveThemeConfig, type FestiveThemeConfig } from '../utils/festiveThemes';

export type QualityTier = 'high' | 'medium' | 'low';

export interface FestiveRuntimeState {
  isPageVisible: boolean;
  prefersReducedMotion: boolean;
  quality: QualityTier;
  /** True when animations should run actively */
  shouldAnimate: boolean;
}

function detectQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || 4;
  const isSmall = window.innerWidth < 400;
  if (cores <= 2 || mem <= 2) return 'low';
  if (cores <= 4 || mem <= 4 || isSmall) return 'medium';
  return 'high';
}

export function useFestiveRuntime(): FestiveRuntimeState {
  const [isPageVisible, setIsPageVisible] = useState<boolean>(
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [quality, setQuality] = useState<QualityTier>(detectQualityTier);

  useEffect(() => {
    const onVisibility = () => setIsPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMq = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq?.addEventListener?.('change', onMq);

    const onResize = () => setQuality(detectQualityTier());
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      mq?.removeEventListener?.('change', onMq);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return {
    isPageVisible,
    prefersReducedMotion,
    quality,
    shouldAnimate: isPageVisible && !prefersReducedMotion,
  };
}

export function useActiveFestiveTheme(): FestiveThemeConfig {
  const currentGame = useGameStore((state) => state.currentGame);
  const festiveTheme = useGameStore((state) => state.festiveTheme);
  const roomTheme = currentGame?.room_theme;
  const activeThemeId =
    roomTheme && roomTheme !== 'none'
      ? roomTheme
      : festiveTheme?.theme_id || 'none';
  return getFestiveThemeConfig(activeThemeId);
}
