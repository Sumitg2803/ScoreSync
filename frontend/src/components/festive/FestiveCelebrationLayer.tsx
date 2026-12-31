import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { useFestiveRuntime } from '../../hooks/useFestiveRuntime';

interface FestiveCelebrationLayerProps {
  themeId: string;
}

const CELEBRATION_PALETTES: Record<string, string[]> = {
  new_year: ['#D97706', '#FBBF24', '#2563EB', '#DB2777', '#FFFFFF'],
  makar_sankranti: ['#F97316', '#FACC15', '#0EA5E9', '#EC4899'],
  republic_independence: ['#FF9933', '#FFFFFF', '#138808'],
  valentines: ['#E11D48', '#FB7185', '#FDA4AF', '#FCE7F3'],
  maha_shivratri: ['#38BDF8', '#E2E8F0', '#FBBF24', '#818CF8'],
  holi: ['#EC4899', '#06B6D4', '#FACC15', '#22C55E', '#A855F7', '#F97316'],
  maharashtra_day: ['#EA580C', '#F97316', '#FACC15', '#FB7185'],
  navratri: ['#DC2626', '#F59E0B', '#0D9488', '#EC4899', '#FDE047'],
  raksha_bandhan: ['#E11D48', '#F59E0B', '#7C3AED', '#FDE047'],
  janmashtami: ['#1D4ED8', '#10B981', '#FBBF24', '#06B6D4'],
  ganesh_chaturthi: ['#EA580C', '#FACC15', '#DB2777', '#F97316'],
  halloween: ['#F97316', '#A855F7', '#84CC16', '#FEF08A'],
  diwali: ['#FBBF24', '#F59E0B', '#EF4444', '#FEF08A'],
  christmas: ['#FFFFFF', '#E0F2FE', '#DC2626', '#16A34A', '#FACC15'],
  cricket_fever: ['#FACC15', '#06B6D4', '#22C55E', '#FFFFFF'],
  birthday: ['#EC4899', '#FACC15', '#38BDF8', '#A855F7', '#22C55E'],
  party: ['#E879F9', '#22D3EE', '#FACC15', '#F43F5E', '#A855F7'],
};

/**
 * Triggers festival-tailored celebration bursts on existing game events
 * (round completed, match started, match completed) with zero extra network calls.
 */
export const FestiveCelebrationLayer: React.FC<FestiveCelebrationLayerProps> = ({ themeId }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const roundCelebration = useGameStore((s) => s.roundCelebration);
  const status = useGameStore((s) => s.currentGame?.status);
  const prevStatusRef = useRef<string | undefined>(status);
  const lastBurstRef = useRef<number>(0);
  const { shouldAnimate, quality } = useFestiveRuntime();

  const triggerBurst = (intensity: 'round' | 'major') => {
    if (!shouldAnimate || themeId === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const p = canvas.parentElement;
    if (p) {
      canvas.width = p.clientWidth;
      canvas.height = p.clientHeight;
    }

    const palette = CELEBRATION_PALETTES[themeId] || ['#FBBF24', '#A855F7', '#FFFFFF'];
    const baseCount = intensity === 'major' ? 56 : 30;
    const count = quality === 'low' ? Math.floor(baseCount * 0.5) : baseCount;

    interface BurstP {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      color: string;
      alpha: number;
      rot: number;
      spin: number;
      shape: 'circle' | 'ribbon' | 'petal';
    }

    const particles: BurstP[] = [];
    const origins =
      intensity === 'major'
        ? [
            { x: canvas.width * 0.2, y: canvas.height * 0.3 },
            { x: canvas.width * 0.8, y: canvas.height * 0.3 },
          ]
        : [{ x: canvas.width * 0.5, y: canvas.height * 0.38 }];

    origins.forEach((origin) => {
      for (let i = 0; i < Math.floor(count / origins.length); i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (intensity === 'major' ? 3.5 : 2.5) + Math.random() * 5.2;
        const shape: BurstP['shape'] =
          themeId === 'christmas' || themeId === 'diwali' || themeId === 'maha_shivratri'
            ? 'circle'
            : themeId === 'valentines' || themeId === 'ganesh_chaturthi' || themeId === 'maharashtra_day'
            ? 'petal'
            : 'ribbon';
        particles.push({
          x: origin.x,
          y: origin.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          r: shape === 'circle' ? 2.5 + Math.random() * 3.5 : 4 + Math.random() * 4,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.2,
          shape,
        });
      }
    });

    let raf = 0;
    const step = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.14;
        pt.vx *= 0.985;
        pt.rot += pt.spin;
        pt.alpha -= 0.015;
        if (pt.alpha <= 0.02) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        if (pt.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, pt.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.shape === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.r, pt.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-pt.r, -pt.r * 0.35, pt.r * 2, pt.r * 0.7);
        }
        ctx.restore();
      }
      if (alive > 0) {
        raf = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    raf = requestAnimationFrame(step);
    window.setTimeout(() => cancelAnimationFrame(raf), 2600);
  };

  useEffect(() => {
    if (roundCelebration?.timestamp && roundCelebration.timestamp !== lastBurstRef.current) {
      lastBurstRef.current = roundCelebration.timestamp;
      triggerBurst('round');
    }
  }, [roundCelebration?.timestamp]);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;
    if (prev !== status && status === 'completed') {
      triggerBurst('major');
    } else if (prev === 'waiting' && status === 'in_progress') {
      triggerBurst('round');
    }
  }, [status]);

  if (themeId === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-40"
    />
  );
};
