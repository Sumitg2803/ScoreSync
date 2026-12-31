import React, { useEffect, useRef } from 'react';
import { useFestiveRuntime } from '../../hooks/useFestiveRuntime';

/**
 * Diwali — Luxurious Royal Festival of Lights:
 * - Draped golden jhalar fairy-light curves twinkling in wave sequences
 * - Twin swaying faceted Akash Kandil star lanterns with flowing tails
 * - Intricate multi-ring Rangoli mandala with subtle draw-in rotation
 * - Sculpted earthen terracotta Diyas (oil sheen, wick, multi-layer flickering flame & glow pool)
 * - Visibility-aware Canvas distant golden fireworks & rising warm embers
 */
export const DiwaliScene: React.FC = () => {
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

    interface Ember { x: number; y: number; vx: number; vy: number; r: number; alpha: number; color: string; }
    interface Spark { x: number; y: number; vx: number; vy: number; alpha: number; color: string; }
    const embers: Ember[] = [];
    const sparks: Spark[] = [];
    const gold = ['#FDE047', '#FBBF24', '#F59E0B', '#FB923C', '#EF4444'];
    const maxEmbers = quality === 'low' ? 14 : 26;

    const burst = () => {
      const cx = canvas.width * (0.18 + Math.random() * 0.64);
      const cy = canvas.height * (0.14 + Math.random() * 0.28);
      const n = quality === 'low' ? 18 : 28;
      const col = gold[Math.floor(Math.random() * gold.length)];
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        const s = 1.0 + Math.random() * 2.4;
        sparks.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, alpha: 0.9, color: i % 3 === 0 ? '#FFFFFF' : col });
      }
    };

    let t = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t++;
      if (t % 95 === 20) burst();
      if (embers.length < maxEmbers && Math.random() < 0.25) {
        embers.push({
          x: Math.random() * canvas.width,
          y: canvas.height - 8,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -(0.6 + Math.random() * 1.1),
          r: 1.5 + Math.random() * 2,
          alpha: 0.8,
          color: gold[Math.floor(Math.random() * 3)],
        });
      }

      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.x += e.vx + Math.sin(t * 0.04 + i) * 0.2;
        e.y += e.vy;
        e.alpha -= 0.005;
        if (e.alpha <= 0 || e.y < 0) {
          embers.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = e.alpha;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.035;
        s.alpha -= 0.015;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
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

  const bulbs = [8, 20, 32, 44, 56, 68, 80, 92];
  const sideDiyas = [
    { cls: 'top-[46%] left-2', i: 0 },
    { cls: 'top-[46%] right-2', i: 1 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Canvas Distant Fireworks & Rising Embers */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90" />

      {/* Warm Diya-Lit Mid Horizon Glow */}
      <div className="absolute top-[42%] left-0 right-0 h-44 bg-gradient-to-t from-amber-500/20 via-orange-500/8 to-transparent" />

      {/* Draped Golden Fairy-Light Jhalar Strings */}
      <svg className="absolute top-0 left-0 w-full h-20 opacity-95" viewBox="0 0 420 80" preserveAspectRatio="none">
        <defs>
          <radialGradient id="dwBulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.7" />
            <stop offset="55%" stopColor="#F97316" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M0 6 Q105 46, 210 10 Q315 46, 420 6" stroke="#FBBF24" strokeWidth="1.5" fill="none" opacity="0.75" />
        {bulbs.map((pct, i) => {
          const x = (pct / 100) * 420;
          const y = 10 + Math.abs(Math.sin((pct / 100) * Math.PI * 2)) * 22;
          const colors = ['#FEF08A', '#F97316', '#F43F5E', '#FBBF24'];
          return (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <line x1="0" y1="-2" x2="0" y2="10" stroke="#FDE68A" strokeWidth="1" />
              <circle cx="0" cy="13" r="8" fill="url(#dwBulbGlow)" />
              <circle cx="0" cy="13" r="4" fill={colors[i % colors.length]} style={{ animation: `festFlicker ${1.4 + (i % 3) * 0.35}s ease-in-out ${i * 0.22}s infinite` }} />
            </g>
          );
        })}
      </svg>

      {/* Twin Swaying Faceted Akash Kandil Star Lanterns */}
      {[12, 88].map((left, i) => (
        <div key={i} className="absolute top-0 -translate-x-1/2 origin-top opacity-90" style={{ left: `${left}%`, animation: `festSwayGentle ${3.6 + i * 0.6}s ease-in-out infinite` }}>
          <div className="w-[1.5px] h-12 bg-amber-300 mx-auto" />
          <svg width="42" height="72" viewBox="0 0 44 76">
            <polygon points="22,4 38,20 22,36 6,20" fill={i === 0 ? '#E11D48' : '#F59E0B'} stroke="#FEF08A" strokeWidth="1.5" />
            <polygon points="22,10 32,20 22,30 12,20" fill="#FEF08A" opacity="0.85" />
            <polygon points="22,14 28,20 22,26 16,20" fill="#FFFFFF" opacity="0.7" />
            <line x1="12" y1="31" x2="8" y2="62" stroke="#F43F5E" strokeWidth="2.2" />
            <line x1="22" y1="36" x2="22" y2="72" stroke="#FDE047" strokeWidth="2.5" />
            <line x1="32" y1="31" x2="36" y2="62" stroke="#F97316" strokeWidth="2.2" />
          </svg>
        </div>
      ))}

      {/* Intricate Rotating Rangoli Mandala Watermark (Open Center) */}
      <svg className="absolute top-[36%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-68 h-68 opacity-[0.18]" style={{ animation: 'festSpinSlow 52s linear infinite' }} viewBox="0 0 220 220" fill="none">
        {Array.from({ length: 16 }, (_, i) => i * 22.5).map((deg) => (
          <path key={deg} d="M110 110 Q94 58, 110 16 Q126 58, 110 110 Z" stroke="#FBBF24" strokeWidth="1.8" transform={`rotate(${deg} 110 110)`} />
        ))}
        <circle cx="110" cy="110" r="46" stroke="#F43F5E" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx="110" cy="110" r="24" stroke="#FDE047" strokeWidth="2.5" />
      </svg>

      {/* Prominent Sculpted Earthen Diyas on Open Mid-Side Perches (inlined gradients) */}
      {sideDiyas.map((d) => (
        <div key={d.i} className={`absolute ${d.cls} opacity-95`}>
          <svg width="56" height="50" viewBox="0 0 56 48">
            <defs>
              <linearGradient id={`dwClay${d.i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D97706" />
                <stop offset="55%" stopColor="#92400E" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
              <radialGradient id={`dwHalo${d.i}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#F97316" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="28" cy="16" r="18" fill={`url(#dwHalo${d.i})`} />
            <g style={{ transformOrigin: '28px 22px', animation: `festFlicker ${1.2 + d.i * 0.22}s ease-in-out infinite` }}>
              <path d="M28 4 C34 12, 34 21, 28 24 C22 21, 22 12, 28 4 Z" fill="#F97316" />
              <path d="M28 9 C32 14, 32 20, 28 22 C24 20, 24 14, 28 9 Z" fill="#FACC15" />
              <path d="M28 14 C30 17, 30 20, 28 21 C26 20, 26 17, 28 14 Z" fill="#FFFFFF" />
            </g>
            <line x1="28" y1="21" x2="28" y2="27" stroke="#1E1B4B" strokeWidth="1.6" />
            <path d="M4 26 Q28 45, 52 26 Q38 30, 28 30 Q18 30, 4 26 Z" fill={`url(#dwClay${d.i})`} stroke="#FBBF24" strokeWidth="1.2" />
            <ellipse cx="28" cy="26" rx="22" ry="4" fill="#451A03" />
            <ellipse cx="28" cy="26" rx="16" ry="2.2" fill="#F59E0B" opacity="0.6" />
          </svg>
        </div>
      ))}
    </div>
  );
};
