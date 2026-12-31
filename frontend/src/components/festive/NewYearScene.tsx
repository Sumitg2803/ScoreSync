import React, { useEffect, useRef } from 'react';
import { useFestiveRuntime } from '../../hooks/useFestiveRuntime';

/**
 * New Year 2027 — Luxurious Bright Champagne & Metallic Foil Celebration:
 * - Reflective metallic foil 2-0-2-7 ornaments swinging on golden beaded chains
 * - Cinematic 2026 -> eraser wipe -> 2027 sparkle reveal
 * - Champagne gold & royal navy bunting + curling gold/silver ribbons
 * - Shaded clinking champagne flutes with rising bubbles & clink starburst
 * - Detailed party popper firing confetti curls
 * - Visibility-aware Canvas physics fireworks tuned for a bright ivory sky
 */
export const NewYearScene: React.FC = () => {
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

    interface Rocket { x: number; y: number; vx: number; vy: number; targetY: number; color: string; trail: { x: number; y: number }[]; }
    interface Spark { x: number; y: number; vx: number; vy: number; alpha: number; color: string; size: number; }
    interface Confetti { x: number; y: number; vx: number; vy: number; w: number; h: number; angle: number; spin: number; color: string; alpha: number; }

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const confetti: Confetti[] = [];
    const palette = ['#B45309', '#D97706', '#2563EB', '#BE185D', '#7C3AED', '#059669'];
    const maxConfetti = quality === 'low' ? 18 : quality === 'medium' ? 28 : 42;
    const sparkCount = quality === 'low' ? 22 : quality === 'medium' ? 32 : 42;

    const launch = () => {
      rockets.push({
        x: canvas.width * (0.14 + Math.random() * 0.72),
        y: canvas.height + 10,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -(5.6 + Math.random() * 2.2),
        targetY: canvas.height * (0.14 + Math.random() * 0.3),
        color: palette[Math.floor(Math.random() * palette.length)],
        trail: [],
      });
    };

    const explode = (r: Rocket) => {
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.16;
        const spd = 1.2 + Math.random() * 3.1;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          alpha: 0.94,
          color: Math.random() > 0.28 ? r.color : '#F59E0B',
          size: 1.8 + Math.random() * 2.1,
        });
      }
    };

    const spawnConfetti = () => {
      if (confetti.length >= maxConfetti) return;
      confetti.push({
        x: Math.random() * canvas.width,
        y: -12,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 1.0 + Math.random() * 1.4,
        w: 6 + Math.random() * 4,
        h: 3 + Math.random() * 2.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.14,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 0.85,
      });
    };

    let tick = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tick++;
      if (tick === 1 || tick % 64 === 12) launch();
      if (tick % 14 === 0) spawnConfetti();

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.992;

        ctx.beginPath();
        r.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 2;
        ctx.stroke();

        if (r.y <= r.targetY) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.048;
        s.vx *= 0.985;
        s.alpha -= 0.015;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.angle += c.spin;
        if (c.y > canvas.height + 18) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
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

  const foilDigits = [
    { d: '2', left: '14%', len: 30, grad: 'url(#foilGold)', delay: '0s' },
    { d: '0', left: '36%', len: 42, grad: 'url(#foilSilver)', delay: '0.5s' },
    { d: '2', left: '58%', len: 34, grad: 'url(#foilRose)', delay: '0.9s' },
    { d: '7', left: '79%', len: 46, grad: 'url(#foilGold)', delay: '0.3s' },
  ];

  const bunting = ['#F59E0B', '#1E1B4B', '#E11D48', '#2563EB', '#D97706', '#7C3AED', '#F59E0B'];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Shared Metallic Foil Gradients */}
      <svg className="absolute w-0 h-0">
        <defs>
          <linearGradient id="foilGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="38%" stopColor="#D97706" />
            <stop offset="70%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id="foilSilver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="45%" stopColor="#64748B" />
            <stop offset="75%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id="foilRose" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCE7F3" />
            <stop offset="45%" stopColor="#DB2777" />
            <stop offset="75%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#831843" />
          </linearGradient>
          <linearGradient id="champagneLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
      </svg>

      {/* Warm Champagne Horizon Atmosphere */}
      <div className="absolute -top-14 -right-14 w-64 h-64 rounded-full bg-amber-300/30 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-72 h-48 rounded-full bg-amber-200/30 blur-3xl" />

      {/* Physics Fireworks & Foil Confetti Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90" />

      {/* Elegant Draped Party Bunting */}
      <svg className="absolute top-0 left-0 w-full h-14 opacity-90" viewBox="0 0 420 56" preserveAspectRatio="none">
        <path d="M0 4 Q210 28, 420 4" stroke="#92400E" strokeWidth="1.4" fill="none" />
        {bunting.map((c, i) => {
          const x = 26 + i * 61;
          const y = 7 + Math.sin((x / 420) * Math.PI) * 11;
          return (
            <g key={i}>
              <polygon points={`${x - 14},${y} ${x + 14},${y} ${x},${y + 24}`} fill={c} opacity="0.92" />
              <polygon points={`${x - 8},${y + 2} ${x + 4},${y + 2} ${x - 2},${y + 12}`} fill="#FFFFFF" opacity="0.22" />
            </g>
          );
        })}
      </svg>

      {/* Curling Gold & Silver Decorative Ribbons in Top Corners */}
      <svg className="absolute top-0 left-0 w-24 h-48 opacity-85" viewBox="0 0 100 190" fill="none">
        <path d="M8 0 C26 26, -6 48, 24 76 C44 96, 6 118, 22 150 C30 166, 14 178, 18 188" stroke="url(#foilGold)" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M30 0 C14 34, 48 56, 26 88 C12 110, 44 134, 28 168" stroke="url(#foilSilver)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg className="absolute top-0 right-0 w-24 h-48 opacity-85 -scale-x-100" viewBox="0 0 100 190" fill="none">
        <path d="M8 0 C26 26, -6 48, 24 76 C44 96, 6 118, 22 150 C30 166, 14 178, 18 188" stroke="url(#foilRose)" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M30 0 C14 34, 48 56, 26 88 C12 110, 44 134, 28 168" stroke="url(#foilGold)" strokeWidth="3" strokeLinecap="round" />
      </svg>

      {/* Hanging Reflective Foil 2-0-2-7 Ornaments on Golden Beaded Strings */}
      {foilDigits.map((item, idx) => (
        <div
          key={idx}
          className="absolute top-0 origin-top flex flex-col items-center opacity-90"
          style={{
            left: item.left,
            animation: `festSway ${3.5 + idx * 0.45}s ease-in-out ${item.delay} infinite`,
          }}
        >
          <div className="w-[1.5px] bg-gradient-to-b from-amber-600 via-amber-400 to-amber-700" style={{ height: item.len }} />
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 border border-amber-700 -mt-1" />
          <svg width="34" height="42" viewBox="0 0 36 44" className="drop-shadow-[0_4px_6px_rgba(120,53,15,0.28)]">
            <text
              x="18"
              y="34"
              textAnchor="middle"
              fontSize="36"
              fontWeight="900"
              fill={item.grad}
              stroke="#FFFFFF"
              strokeWidth="1"
            >
              {item.d}
            </text>
          </svg>
        </div>
      ))}

      {/* Shaded Clinking Champagne Flutes with Bubbles (Bottom-Left) */}
      <svg className="absolute bottom-2 left-2 w-24 h-28 opacity-90" viewBox="0 0 96 112" fill="none">
        {/* Left flute */}
        <g transform="rotate(-14 38 72)">
          <path d="M26 24 H48 L44 62 Q37 70, 30 62 Z" fill="rgba(255,255,255,0.75)" stroke="#B45309" strokeWidth="1.4" />
          <path d="M28 38 H46 L43 61 Q37 68, 31 61 Z" fill="url(#champagneLiquid)" opacity="0.9" />
          <line x1="31" y1="28" x2="32" y2="56" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.7" />
          <circle cx="35" cy="48" r="1.4" fill="#FFFFFF" />
          <circle cx="40" cy="43" r="1.1" fill="#FFFFFF" />
          <line x1="37" y1="67" x2="37" y2="96" stroke="#92400E" strokeWidth="2.2" />
          <ellipse cx="37" cy="98" rx="11" ry="3.2" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
        </g>
        {/* Right flute */}
        <g transform="rotate(14 58 72)">
          <path d="M48 24 H70 L66 62 Q59 70, 52 62 Z" fill="rgba(255,255,255,0.75)" stroke="#B45309" strokeWidth="1.4" />
          <path d="M50 38 H68 L65 61 Q59 68, 53 61 Z" fill="url(#champagneLiquid)" opacity="0.9" />
          <line x1="53" y1="28" x2="54" y2="56" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.7" />
          <circle cx="60" cy="49" r="1.3" fill="#FFFFFF" />
          <circle cx="56" cy="42" r="1" fill="#FFFFFF" />
          <line x1="59" y1="67" x2="59" y2="96" stroke="#92400E" strokeWidth="2.2" />
          <ellipse cx="59" cy="98" rx="11" ry="3.2" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
        </g>
        {/* Sparkle Starburst at Clink Point */}
        <path
          d="M48 6 L50.5 15 L59.5 17.5 L50.5 20 L48 29 L45.5 20 L36.5 17.5 L45.5 15 Z"
          fill="#F59E0B"
          style={{ transformOrigin: '48px 17px', animation: 'festGlint 2.8s ease-in-out infinite' }}
        />
      </svg>

      {/* Detailed Party Popper Launching Foil Curls (Bottom-Right) */}
      <svg className="absolute bottom-3 right-2 w-20 h-20 opacity-90" viewBox="0 0 80 80" fill="none">
        <defs>
          <linearGradient id="popperGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>
        </defs>
        <polygon points="10,68 42,28 54,40" fill="url(#popperGrad)" stroke="#78350F" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M22 53 L32 63 M32 41 L44 53" stroke="#E11D48" strokeWidth="3.2" />
        <ellipse cx="48" cy="34" rx="8.5" ry="3.5" transform="rotate(45 48 34)" fill="#78350F" />
        {/* Burst Ribbons */}
        <path d="M52 28 C60 12, 68 14, 72 6" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M56 36 C66 28, 70 30, 76 22" stroke="#DB2777" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M46 20 C44 10, 50 8, 52 2" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="66" cy="18" r="2.6" fill="#7C3AED" />
        <circle cx="60" cy="10" r="2.2" fill="#F59E0B" />
      </svg>

      {/* Playful Metallic 2026 -> Eraser Wipe -> 2027 Transformation */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center justify-center">
        <div className="relative px-4 py-1.5 rounded-full bg-white/95 shadow-lg border border-amber-400/80 flex items-center text-2xl font-black tracking-widest">
          <span className="text-[#1E1B4B]">202</span>
          <span className="relative inline-block w-5 h-8 text-center">
            <span className="absolute inset-0 text-rose-500" style={{ animation: 'festEraseSix 7s ease-in-out infinite' }}>
              6
            </span>
            <span
              className="absolute inset-0 text-amber-600 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]"
              style={{ animation: 'festRevealSeven 7s ease-in-out infinite' }}
            >
              7
            </span>
            <span
              className="absolute -top-1 -left-1 w-5 h-6 rounded-sm bg-gradient-to-b from-pink-400 to-rose-600 border border-white shadow-md"
              style={{ animation: 'festEraserSweep 7s ease-in-out infinite' }}
            />
          </span>
        </div>
      </div>
    </div>
  );
};
