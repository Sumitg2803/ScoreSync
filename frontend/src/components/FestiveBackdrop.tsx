import React, { useEffect, useRef } from 'react';
import type { FestiveThemeConfig } from '../utils/festiveThemes';

interface FestiveBackdropProps {
  theme: FestiveThemeConfig;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  angle: number;
  spin: number;
  kind: 'circle' | 'rect' | 'heart' | 'petal' | 'kite' | 'snow' | 'spark' | 'balloon' | 'star';
}

export const FestiveBackdrop: React.FC<FestiveBackdropProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (theme.particleMode === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const particles: Particle[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = theme.particleColors.length ? theme.particleColors : ['#FFFFFF'];
    const pick = () => colors[Math.floor(Math.random() * colors.length)];

    const spawnFireworkBurst = () => {
      const cx = canvas.width * (0.15 + Math.random() * 0.7);
      const cy = canvas.height * (0.12 + Math.random() * 0.45);
      const count = 26;
      const baseColor = pick();
      for (let i = 0; i < count; i++) {
        const theta = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 1.2 + Math.random() * 2.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed,
          size: 2 + Math.random() * 2.5,
          color: Math.random() > 0.35 ? baseColor : pick(),
          alpha: 1,
          decay: 0.013 + Math.random() * 0.012,
          angle: 0,
          spin: 0,
          kind: 'spark',
        });
      }
    };

    const spawnAmbient = () => {
      const w = canvas.width || 400;
      const h = canvas.height || 800;
      const mode = theme.particleMode;

      if (mode === 'fireworks' || mode === 'diwali') {
        if (Math.random() < 0.035) spawnFireworkBurst();
        if (particles.length < 70 && Math.random() < 0.45) {
          particles.push({
            x: Math.random() * w,
            y: h + 10,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -(0.8 + Math.random() * 1.4),
            size: mode === 'diwali' ? 4 + Math.random() * 4 : 2 + Math.random() * 3,
            color: pick(),
            alpha: 0.85,
            decay: 0.004,
            angle: 0,
            spin: 0,
            kind: 'circle',
          });
        }
      } else if (mode === 'snow') {
        if (particles.length < 75 && Math.random() < 0.55) {
          particles.push({
            x: Math.random() * w,
            y: -10,
            vx: (Math.random() - 0.5) * 0.9,
            vy: 0.9 + Math.random() * 1.8,
            size: 2.5 + Math.random() * 4.5,
            color: Math.random() > 0.2 ? '#FFFFFF' : pick(),
            alpha: 0.85,
            decay: 0.001,
            angle: Math.random() * Math.PI * 2,
            spin: 0.02,
            kind: 'snow',
          });
        }
      } else if (mode === 'hearts') {
        if (particles.length < 40 && Math.random() < 0.35) {
          particles.push({
            x: Math.random() * w,
            y: h + 15,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -(0.9 + Math.random() * 1.5),
            size: 7 + Math.random() * 8,
            color: pick(),
            alpha: 0.8,
            decay: 0.003,
            angle: (Math.random() - 0.5) * 0.4,
            spin: 0.01,
            kind: 'heart',
          });
        }
      } else if (mode === 'kites') {
        if (particles.length < 28 && Math.random() < 0.25) {
          particles.push({
            x: Math.random() * w,
            y: h + 20,
            vx: (Math.random() - 0.5) * 1.2,
            vy: -(0.8 + Math.random() * 1.1),
            size: 10 + Math.random() * 8,
            color: pick(),
            alpha: 0.85,
            decay: 0.0025,
            angle: (Math.random() - 0.5) * 0.5,
            spin: 0.005,
            kind: 'kite',
          });
        }
      } else if (mode === 'birthday') {
        if (particles.length < 65 && Math.random() < 0.45) {
          const isBalloon = Math.random() < 0.28;
          particles.push({
            x: Math.random() * w,
            y: isBalloon ? h + 20 : -10,
            vx: (Math.random() - 0.5) * 1.1,
            vy: isBalloon ? -(1.0 + Math.random() * 1.2) : 1.5 + Math.random() * 2.0,
            size: isBalloon ? 10 + Math.random() * 7 : 4 + Math.random() * 4,
            color: pick(),
            alpha: 0.85,
            decay: 0.002,
            angle: Math.random() * Math.PI * 2,
            spin: 0.07,
            kind: isBalloon ? 'balloon' : 'rect',
          });
        }
      } else if (mode === 'holi') {
        if (particles.length < 60 && Math.random() < 0.45) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4,
            size: 6 + Math.random() * 14,
            color: pick(),
            alpha: 0.55,
            decay: 0.008,
            angle: 0,
            spin: 0,
            kind: 'circle',
          });
        }
      } else if (mode === 'bhagwa' || mode === 'petals' || mode === 'peacock' || mode === 'rakhi' || mode === 'tricolor') {
        if (particles.length < 55 && Math.random() < 0.45) {
          particles.push({
            x: Math.random() * w,
            y: -12,
            vx: (Math.random() - 0.5) * 1.3,
            vy: 1.1 + Math.random() * 1.7,
            size: 5 + Math.random() * 5,
            color: pick(),
            alpha: 0.82,
            decay: 0.002,
            angle: Math.random() * Math.PI * 2,
            spin: 0.05,
            kind: mode === 'tricolor' ? 'rect' : 'petal',
          });
        }
      } else {
        // cosmic, garba, halloween, cricket, party
        if (particles.length < 65 && Math.random() < 0.5) {
          particles.push({
            x: Math.random() * w,
            y: mode === 'cosmic' ? Math.random() * h : -10,
            vx: (Math.random() - 0.5) * 1.4,
            vy: mode === 'cosmic' ? (Math.random() - 0.5) * 0.4 : 1.4 + Math.random() * 2.1,
            size: 3 + Math.random() * 4,
            color: pick(),
            alpha: 0.85,
            decay: mode === 'cosmic' ? 0.008 : 0.0025,
            angle: Math.random() * Math.PI * 2,
            spin: 0.08,
            kind: mode === 'party' || mode === 'cricket' ? 'rect' : 'star',
          });
        }
      }
    };

    const drawHeart = (x: number, y: number, s: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.85, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      spawnAmbient();

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        p.alpha -= p.decay;

        if (p.kind === 'spark') {
          p.vy += 0.035;
        }

        if (p.alpha <= 0 || p.y > canvas.height + 40 || p.y < -40) {
          particles.splice(i, 1);
          continue;
        }

        if (p.kind === 'heart') {
          drawHeart(p.x, p.y, p.size, p.color, p.alpha);
        } else if (p.kind === 'kite') {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.75, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.75, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'balloon') {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * 0.75, p.size, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + p.size);
          ctx.lineTo(p.x, p.y + p.size + 14);
          ctx.stroke();
          ctx.restore();
        } else if (p.kind === 'rect') {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
          ctx.restore();
        } else if (p.kind === 'petal') {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  if (theme.particleMode === 'none') return null;

  return (
    <>
      {/* Top Festive Ribbon Bar */}
      <div
        className={`absolute top-0 left-0 right-0 h-1.5 z-30 bg-gradient-to-r ${theme.topAccentGradient} pointer-events-none`}
      />

      {/* Party Mode Neon Disco Sweeps */}
      {theme.particleMode === 'party' && (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-fuchsia-500/25 blur-3xl animate-pulse" />
          <div className="absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-cyan-400/25 blur-3xl animate-pulse" />
        </div>
      )}

      {/* Diwali Warm Diya Bottom Glow */}
      {theme.particleMode === 'diwali' && (
        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-amber-500/25 via-orange-500/10 to-transparent pointer-events-none z-0" />
      )}

      {/* Canvas Particle Engine */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
      />
    </>
  );
};
