import React, { useEffect, useRef } from 'react';
import { useFestiveRuntime } from '../../hooks/useFestiveRuntime';

/**
 * Christmas — Magical Snowy Winter Village:
 * - Layered snow-capped pine branches & holly berries with swinging glossy baubles across top corners
 * - Santa sleigh pulled by leaping reindeer gliding across the sky
 * - Detailed decorated Christmas tree with glowing garland, baubles, star & wrapped gifts (bottom-left)
 * - Cute scarf-wearing Snowman with swaying scarf & top hat (bottom-right)
 * - Multi-depth Canvas snowfall with true drawn 6-point crystalline snowflakes + soft bokeh flakes
 * - Sculpted snow-bank horizon
 */
export const ChristmasScene: React.FC = () => {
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

    const count = quality === 'low' ? 24 : quality === 'medium' ? 40 : 58;
    interface Flake { x: number; y: number; r: number; vy: number; vx: number; rot: number; spin: number; alpha: number; crystal: boolean; }
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * (canvas.width || 400),
      y: Math.random() * (canvas.height || 800),
      r: i % 4 === 0 ? 5.5 + Math.random() * 3.5 : 2 + Math.random() * 2.5,
      vy: 0.5 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.65,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      alpha: 0.55 + Math.random() * 0.4,
      crystal: i % 4 === 0,
    }));

    const drawCrystal = (r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.stroke();
    };

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      flakes.forEach((f) => {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.35;
        f.rot += f.spin;
        if (f.y > canvas.height + 16) {
          f.y = -14;
          f.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          ctx.strokeStyle = '#BAE6FD';
          ctx.lineWidth = 1.4;
          drawCrystal(f.r);
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [shouldAnimate, quality]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <radialGradient id="baubleRed" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="50%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
          <radialGradient id="baubleGold" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
        </defs>
      </svg>

      {/* Multi-depth Parallax Crystalline Snowfall */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-10" />

      {/* Top-Left Snow-Capped Pine Branch Garland & Swinging Baubles */}
      <svg className="absolute top-0 left-0 w-40 h-28 opacity-95" viewBox="0 0 160 112" fill="none">
        <path d="M-4 4 Q58 42, 146 10" stroke="#14532D" strokeWidth="14" strokeLinecap="round" />
        <path d="M-4 4 Q58 42, 146 10" stroke="#16A34A" strokeWidth="8" strokeDasharray="8 6" strokeLinecap="round" />
        {/* Delicate Snow dusting on branch */}
        <path d="M4 2 Q54 34, 134 6" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="14 10" opacity="0.88" />
        {/* Swinging Red Bauble */}
        <g style={{ transformOrigin: '42px 26px', animation: 'festSwayGentle 3.6s ease-in-out infinite' }}>
          <line x1="42" y1="26" x2="42" y2="44" stroke="#FBBF24" strokeWidth="1.2" />
          <rect x="38" y="42" width="8" height="4" rx="1" fill="#FBBF24" />
          <circle cx="42" cy="56" r="11" fill="url(#baubleRed)" />
          <circle cx="38" cy="52" r="2.6" fill="#FFFFFF" opacity="0.6" />
        </g>
        {/* Swinging Gold Bauble */}
        <g style={{ transformOrigin: '86px 28px', animation: 'festSwayGentle 4.2s ease-in-out -0.6s infinite' }}>
          <line x1="86" y1="28" x2="86" y2="42" stroke="#FBBF24" strokeWidth="1.2" />
          <circle cx="86" cy="50" r="8.5" fill="url(#baubleGold)" />
          <circle cx="83" cy="47" r="2" fill="#FFFFFF" opacity="0.6" />
        </g>
      </svg>

      {/* Top-Right Pine Branch Garland & Holly Berries */}
      <svg className="absolute top-0 right-0 w-40 h-28 opacity-95 -scale-x-100" viewBox="0 0 160 112" fill="none">
        <path d="M-4 4 Q58 42, 146 10" stroke="#14532D" strokeWidth="14" strokeLinecap="round" />
        <path d="M-4 4 Q58 42, 146 10" stroke="#16A34A" strokeWidth="8" strokeDasharray="8 6" strokeLinecap="round" />
        <path d="M4 2 Q54 34, 134 6" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="14 10" opacity="0.88" />
        <g style={{ transformOrigin: '48px 26px', animation: 'festSwayGentle 3.9s ease-in-out -0.3s infinite' }}>
          <line x1="48" y1="26" x2="48" y2="44" stroke="#FBBF24" strokeWidth="1.2" />
          <circle cx="48" cy="55" r="10.5" fill="url(#baubleGold)" />
          <circle cx="44" cy="51" r="2.2" fill="#FFFFFF" opacity="0.6" />
        </g>
        {/* Holly */}
        <circle cx="98" cy="24" r="3" fill="#B91C1C" />
        <circle cx="104" cy="26" r="3" fill="#DC2626" />
        <circle cx="100" cy="29" r="3" fill="#991B1B" />
      </svg>

      {/* Distant Santa Sleigh & Reindeer Gliding Across Sky */}
      <div
        className="absolute top-16 left-0 opacity-45"
        style={{ animation: 'festSleighAcross 24s linear infinite' }}
      >
        <svg width="108" height="32" viewBox="0 0 120 34" fill="#1E3A5F">
          {/* Sleigh */}
          <path d="M6 22 Q18 28, 34 22 L38 14 L20 14 L18 20 Z" />
          <path d="M4 26 Q20 32, 38 25" stroke="#1E3A5F" strokeWidth="1.8" fill="none" />
          <circle cx="25" cy="9" r="3.4" />
          {/* Reins */}
          <line x1="37" y1="16" x2="96" y2="14" stroke="#1E3A5F" strokeWidth="1" />
          {/* Reindeer pair */}
          {[68, 92].map((rx, i) => (
            <g key={rx} transform={`translate(${rx}, ${i === 0 ? 18 : 15})`}>
              <ellipse cx="0" cy="0" rx="7" ry="3.8" />
              <line x1="4" y1="-2" x2="8" y2="-8" stroke="#1E3A5F" strokeWidth="1.5" />
              <line x1="-4" y1="3" x2="-7" y2="8" stroke="#1E3A5F" strokeWidth="1.2" />
              <line x1="3" y1="3" x2="7" y2="8" stroke="#1E3A5F" strokeWidth="1.2" />
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom-Left Decorated Snow-Covered Christmas Tree + Gifts */}
      <svg className="absolute bottom-2 left-1 w-28 h-40 opacity-95" viewBox="0 0 112 152">
        <rect x="48" y="114" width="16" height="24" rx="2" fill="#78350F" />
        {/* Layered Shaded Pine Boughs */}
        <polygon points="56,42 12,118 100,118" fill="#14532D" />
        <polygon points="56,28 20,90 92,90" fill="#15803D" />
        <polygon points="56,14 28,62 84,62" fill="#16A34A" />
        {/* Soft snow caps on boughs */}
        <path d="M36 46 Q56 54, 76 46" stroke="#FFFFFF" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.85" />
        <path d="M26 84 Q56 96, 86 84" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.82" />
        {/* Glowing Twinkle Lights */}
        {[
          { x: 48, y: 44, c: '#FACC15' },
          { x: 64, y: 52, c: '#EF4444' },
          { x: 38, y: 78, c: '#38BDF8' },
          { x: 70, y: 74, c: '#FACC15' },
          { x: 30, y: 108, c: '#EF4444' },
          { x: 56, y: 98, c: '#FDE047' },
          { x: 80, y: 106, c: '#38BDF8' },
        ].map((l, i) => (
          <circle
            key={i}
            cx={l.x}
            cy={l.y}
            r="3.2"
            fill={l.c}
            style={{ animation: `festFlicker ${1.4 + (i % 3) * 0.4}s infinite` }}
          />
        ))}
        {/* Star Topper */}
        <polygon points="56,2 59,10 67,10 61,15 63,23 56,18 49,23 51,15 45,10 53,10" fill="#FACC15" stroke="#B45309" strokeWidth="0.8" />
        {/* Mini Wrapped Gift */}
        <rect x="74" y="122" width="22" height="18" rx="2" fill="#DC2626" stroke="#991B1B" strokeWidth="1" />
        <rect x="83" y="122" width="4" height="18" fill="#FACC15" />
        <rect x="74" y="129" width="22" height="4" fill="#FACC15" />
      </svg>

      {/* Bottom-Right Cute Scarf-Wearing Snowman */}
      <svg className="absolute bottom-3 right-3 w-20 h-28 opacity-95" viewBox="0 0 80 112">
        {/* Body */}
        <circle cx="40" cy="84" r="21" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
        <circle cx="40" cy="54" r="15" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
        <circle cx="40" cy="30" r="11" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
        {/* Coal Buttons & Eyes */}
        <circle cx="40" cy="50" r="2" fill="#0F172A" />
        <circle cx="40" cy="59" r="2" fill="#0F172A" />
        <circle cx="36" cy="27" r="1.6" fill="#0F172A" />
        <circle cx="44" cy="27" r="1.6" fill="#0F172A" />
        {/* Carrot Nose */}
        <polygon points="40,30 52,33 40,35" fill="#F97316" />
        {/* Cozy Red Scarf with gentle wind sway */}
        <rect x="29" y="39" width="22" height="6" rx="3" fill="#DC2626" />
        <path
          d="M46 42 L56 62 L49 64 L42 44 Z"
          fill="#B91C1C"
          style={{ transformOrigin: '45px 42px', animation: 'festScarfWave 3.2s ease-in-out infinite' }}
        />
        {/* Classic Top Hat */}
        <rect x="26" y="18" width="28" height="4" rx="2" fill="#1E293B" />
        <rect x="31" y="4" width="18" height="15" rx="2" fill="#0F172A" />
        <rect x="31" y="14" width="18" height="3.5" fill="#DC2626" />
      </svg>

      {/* Sculpted Snow-Bank Horizon */}
      <svg className="absolute bottom-0 left-0 w-full h-12 opacity-95" viewBox="0 0 420 48" preserveAspectRatio="none">
        <path d="M0 48 V22 Q70 6, 150 22 Q240 36, 330 16 Q390 4, 420 18 V48 Z" fill="#FFFFFF" />
      </svg>
    </div>
  );
};
