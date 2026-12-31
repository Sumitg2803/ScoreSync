import React, { useEffect, useRef } from 'react';
import { useFestiveRuntime } from '../../hooks/useFestiveRuntime';

/**
 * Holi — Explosive Festival of Colours (Crisp Pure White Canvas):
 * - Visibility-aware Canvas expanding organic gulal powder clouds that burst & dissolve
 * - Glossy wet paint-splatter SVGs with specular highlights & slow gravity drips around edges
 * - Detailed traditional Pichkari (water gun) in bottom-left corner
 * - Colourful flying water balloons along bottom-right
 */
export const HoliScene: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate, quality } = useFestiveRuntime();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      canvas.width = p.clientWidth;
      canvas.height = p.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    if (!shouldAnimate) return () => window.removeEventListener('resize', resize);

    const colors = ['#EC4899', '#06B6D4', '#EAB308', '#22C55E', '#9333EA', '#F97316'];
    interface Cloud { x: number; y: number; r: number; maxR: number; color: string; alpha: number; }
    interface Drop { x: number; y: number; vx: number; vy: number; r: number; color: string; alpha: number; }
    const clouds: Cloud[] = [];
    const drops: Drop[] = [];

    const triggerGulal = () => {
      const edge = Math.random() > 0.5;
      const cx = edge ? canvas.width * (0.06 + Math.random() * 0.16) : canvas.width * (0.78 + Math.random() * 0.16);
      const cy = canvas.height * (0.14 + Math.random() * 0.72);
      const col = colors[Math.floor(Math.random() * colors.length)];
      clouds.push({ x: cx, y: cy, r: 8, maxR: 55 + Math.random() * 35, color: col, alpha: 0.24 });
      const n = quality === 'low' ? 6 : 12;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 1.6 + Math.random() * 3.0;
        drops.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2 + Math.random() * 3.2, color: col, alpha: 0.75 });
      }
    };

    let t = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t++;
      if (t === 1 || t % 75 === 0) triggerGulal();

      for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i];
        c.r += (c.maxR - c.r) * 0.05;
        c.alpha -= 0.0022;
        if (c.alpha <= 0.01) {
          clouds.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(c.x, c.y, c.r * 0.1, c.x, c.y, c.r);
        g.addColorStop(0, c.color);
        g.addColorStop(1, 'transparent');
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.06;
        d.alpha -= 0.014;
        if (d.alpha <= 0) {
          drops.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [shouldAnimate, quality]);

  const splashes = [
    { top: '-12px', left: '-18px', size: 145, color: '#EC4899', delay: '0s', dur: '7.5s' },
    { top: '18px', right: '-24px', size: 132, color: '#06B6D4', delay: '-2.2s', dur: '8s' },
    { top: '34%', left: '-30px', size: 112, color: '#EAB308', delay: '-4.4s', dur: '8.4s' },
    { top: '52%', right: '-22px', size: 118, color: '#9333EA', delay: '-1.5s', dur: '7.6s' },
    { bottom: '-12px', left: '-14px', size: 148, color: '#22C55E', delay: '-3.5s', dur: '8.6s' },
    { bottom: '6px', right: '-18px', size: 136, color: '#F97316', delay: '-5.5s', dur: '8.2s' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Expanding Organic Gulal Powder Cloud Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Organic Wet Paint Splashes with Gloss & Drips */}
      {splashes.map((s, idx) => (
        <div
          key={idx}
          className="absolute origin-center"
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            bottom: s.bottom,
            width: s.size,
            height: s.size,
            animation: `festSplashPop ${s.dur} ease-out ${s.delay} infinite`,
          }}
        >
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <path
              d="M60 18 C72 14, 78 28, 92 28 C104 28, 102 44, 96 54 C106 66, 98 84, 84 82 C78 96, 60 100, 50 90 C36 98, 22 86, 26 70 C14 62, 16 42, 30 38 C28 22, 46 16, 60 18 Z"
              fill={s.color}
              opacity="0.72"
            />
            <ellipse cx="48" cy="40" rx="12" ry="5" transform="rotate(-25 48 40)" fill="#FFFFFF" opacity="0.28" />
            <circle cx="14" cy="24" r="5" fill={s.color} opacity="0.78" />
            <circle cx="106" cy="18" r="4.5" fill={s.color} opacity="0.8" />
            <circle cx="110" cy="86" r="5.5" fill={s.color} opacity="0.75" />
            <circle cx="18" cy="102" r="4" fill={s.color} opacity="0.75" />
            <rect
              x="56"
              y="88"
              width="5"
              height="26"
              rx="2.5"
              fill={s.color}
              opacity="0.68"
              style={{ transformOrigin: '58px 88px', animation: `festDrip ${s.dur} ease-in ${s.delay} infinite` }}
            />
          </svg>
        </div>
      ))}

      {/* Traditional Pichkari (Bottom-Left) */}
      <svg className="absolute bottom-3 left-2 w-24 h-16 opacity-85 -rotate-12" viewBox="0 0 110 56" fill="none">
        <rect x="26" y="20" width="58" height="16" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" />
        <rect x="40" y="20" width="12" height="16" fill="#EC4899" />
        <rect x="62" y="20" width="12" height="16" fill="#06B6D4" />
        {/* Nozzle */}
        <polygon points="84,22 104,26 104,30 84,34" fill="#B45309" />
        {/* Plunger */}
        <line x1="8" y1="28" x2="26" y2="28" stroke="#78350F" strokeWidth="3.5" />
        <circle cx="8" cy="28" r="6" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
        {/* Spray droplets */}
        <circle cx="107" cy="22" r="2.5" fill="#EC4899" />
        <circle cx="109" cy="30" r="2" fill="#06B6D4" />
      </svg>

      {/* Water Balloons (Bottom-Right) */}
      <svg className="absolute bottom-3 right-3 w-16 h-14 opacity-85" viewBox="0 0 64 56">
        <ellipse cx="22" cy="30" rx="14" ry="12" fill="#06B6D4" opacity="0.88" />
        <ellipse cx="18" cy="25" rx="4" ry="2.2" fill="#FFFFFF" opacity="0.55" />
        <ellipse cx="44" cy="34" rx="13" ry="11" fill="#EC4899" opacity="0.88" />
        <ellipse cx="40" cy="29" rx="3.5" ry="2" fill="#FFFFFF" opacity="0.55" />
      </svg>
    </div>
  );
};
