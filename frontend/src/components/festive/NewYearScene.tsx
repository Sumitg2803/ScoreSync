import React, { useEffect, useRef } from 'react';

/**
 * New Year 2027 (Bright Celebratory Champagne & Ivory Edition):
 * - Hanging swinging foil 2-0-2-7 ornaments from top edge
 * - Festive triangular gold/navy party bunting across top
 * - Playful "2026 -> eraser wipes away 6 -> reveals 7 (2027)" motif
 * - Clinking champagne glasses with rising golden bubbles in bottom-left
 * - Party popper confetti cannons peeking from corners
 * - High-contrast colorful rising fireworks canvas tuned for light background
 */
export const NewYearScene: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    interface Rocket { x: number; y: number; vy: number; targetY: number; color: string; trail: { x: number; y: number }[]; }
    interface Spark { x: number; y: number; vx: number; vy: number; alpha: number; color: string; size: number; }
    interface Confetti { x: number; y: number; vx: number; vy: number; w: number; h: number; angle: number; spin: number; color: string; alpha: number; }
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const confetti: Confetti[] = [];
    // Rich vibrant colors that POP crisply on bright champagne-white canvas
    const palette = ['#D97706', '#DB2777', '#2563EB', '#7C3AED', '#059669', '#DC2626'];

    const launch = () => {
      rockets.push({
        x: canvas.width * (0.14 + Math.random() * 0.72),
        y: canvas.height + 10,
        vy: -(5.4 + Math.random() * 2.2),
        targetY: canvas.height * (0.14 + Math.random() * 0.34),
        color: palette[Math.floor(Math.random() * palette.length)],
        trail: [],
      });
    };

    const explode = (r: Rocket) => {
      const count = 30;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
        const spd = 1.4 + Math.random() * 2.9;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          alpha: 0.92,
          color: Math.random() > 0.25 ? r.color : '#F59E0B',
          size: 2 + Math.random() * 2.2,
        });
      }
    };

    const spawnConfetti = () => {
      if (confetti.length > 35) return;
      confetti.push({
        x: Math.random() * (canvas.width || 400),
        y: -12,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.2 + Math.random() * 1.5,
        w: 6 + Math.random() * 4,
        h: 3 + Math.random() * 3,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.15,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 0.85,
      });
    };

    let tickCount = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tickCount++;
      if (tickCount % 55 === 8 || tickCount === 1) launch();
      if (tickCount % 16 === 0) spawnConfetti();

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();
        r.y += r.vy;
        r.vy *= 0.992;

        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = 0.55;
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
        s.vy += 0.045;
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
        if (c.y > canvas.height + 20) {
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
  }, []);

  const hangingDigits = [
    { d: '2', left: '16%', len: 30, delay: '0s', color: '#D97706' },
    { d: '0', left: '38%', len: 42, delay: '0.4s', color: '#2563EB' },
    { d: '2', left: '60%', len: 34, delay: '0.8s', color: '#DB2777' },
    { d: '7', left: '80%', len: 48, delay: '0.2s', color: '#7C3AED' },
  ];

  const buntingColors = ['#F59E0B', '#1E1B4B', '#EC4899', '#2563EB', '#F59E0B', '#7C3AED', '#F59E0B'];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Subtle Golden Ambient Glow */}
      <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-amber-300/30 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-60 h-44 rounded-full bg-amber-200/35 blur-3xl" />

      {/* Colorful Fireworks & Confetti Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-85" />

      {/* Festive Gold & Navy Party Bunting */}
      <svg className="absolute top-0 left-0 w-full h-12 opacity-85" viewBox="0 0 420 48" preserveAspectRatio="none">
        <path d="M0 4 Q210 26, 420 4" stroke="#92400E" strokeWidth="1.2" fill="none" />
        {buntingColors.map((c, i) => {
          const x = 22 + i * 62;
          const y = 7 + Math.sin((x / 420) * Math.PI) * 10;
          return <polygon key={i} points={`${x - 14},${y} ${x + 14},${y} ${x},${y + 22}`} fill={c} opacity="0.88" />;
        })}
      </svg>

      {/* Curly Metallic Streamer Ribbons on Top Corners */}
      <svg className="absolute top-0 left-0 w-24 h-44 opacity-80" viewBox="0 0 100 180" fill="none">
        <path d="M10 0 C25 25, -5 45, 22 70 C40 90, 5 110, 20 140" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 0 C15 30, 48 52, 26 84 C12 104, 42 126, 28 158" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg className="absolute top-0 right-0 w-24 h-44 opacity-80 -scale-x-100" viewBox="0 0 100 180" fill="none">
        <path d="M10 0 C25 25, -5 45, 22 70 C40 90, 5 110, 20 140" stroke="#DB2777" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 0 C15 30, 48 52, 26 84 C12 104, 42 126, 28 158" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {/* Hanging Swinging 2-0-2-7 Foil Ornaments */}
      {hangingDigits.map((item, idx) => (
        <div
          key={idx}
          className="absolute top-0 origin-top flex flex-col items-center opacity-85"
          style={{
            left: item.left,
            animation: `festSway ${3.4 + idx * 0.5}s ease-in-out ${item.delay} infinite`,
          }}
        >
          <div className="w-[1.5px] bg-gradient-to-b from-amber-500 to-slate-400" style={{ height: item.len }} />
          <div
            className="text-2xl font-black leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)]"
            style={{ color: item.color }}
          >
            {item.d}
          </div>
        </div>
      ))}

      {/* Clinking Champagne Glasses & Rising Bubbles (bottom-left) */}
      <svg className="absolute bottom-3 left-2 w-20 h-24 opacity-80" viewBox="0 0 80 96" fill="none">
        <g transform="rotate(-14 34 62)">
          <path d="M22 24 H42 L38 56 Q32 62, 26 56 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="1.6" />
          <line x1="32" y1="60" x2="32" y2="86" stroke="#B45309" strokeWidth="2.2" />
          <line x1="22" y1="86" x2="42" y2="86" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <g transform="rotate(14 48 62)">
          <path d="M38 24 H58 L54 56 Q48 62, 42 56 Z" fill="#FEF08A" stroke="#D97706" strokeWidth="1.6" />
          <line x1="48" y1="60" x2="48" y2="86" stroke="#D97706" strokeWidth="2.2" />
          <line x1="38" y1="86" x2="58" y2="86" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* Clink Sparkle */}
        <path d="M40 8 L42 15 L49 17 L42 19 L40 26 L38 19 L31 17 L38 15 Z" fill="#F59E0B" style={{ animation: 'festFlicker 1.4s infinite' }} />
      </svg>

      {/* Party Popper Burst (bottom-right) */}
      <svg className="absolute bottom-3 right-2 w-16 h-16 opacity-80" viewBox="0 0 64 64" fill="none">
        <polygon points="10,54 34,26 42,34" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
        <path d="M22 40 L28 46 M17 47 L21 51" stroke="#DB2777" strokeWidth="2.5" />
        <path d="M38 22 C44 10, 52 12, 56 6" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M44 28 C52 24, 56 26, 60 20" stroke="#EC4899" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="48" cy="14" r="2.5" fill="#7C3AED" />
        <circle cx="56" cy="30" r="2" fill="#059669" />
      </svg>

      {/* Playful 2026 -> Eraser Wipe -> 2027 Animation at Bottom Horizon */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center justify-center">
        <div className="relative px-4 py-1.5 rounded-full bg-white/90 shadow-md border border-amber-400/70 flex items-center text-2xl font-black tracking-widest">
          <span className="text-[#1E1B4B]">202</span>
          <span className="relative inline-block w-5 h-8 text-center">
            <span
              className="absolute inset-0 text-rose-500"
              style={{ animation: 'festEraseSix 7s ease-in-out infinite' }}
            >
              6
            </span>
            <span
              className="absolute inset-0 text-amber-600"
              style={{ animation: 'festRevealSeven 7s ease-in-out infinite' }}
            >
              7
            </span>
            {/* Animated Eraser sweeping across 6 */}
            <span
              className="absolute -top-1 -left-1 w-5 h-6 rounded-sm bg-gradient-to-b from-pink-400 to-rose-500 border border-white shadow-md"
              style={{ animation: 'festEraserSweep 7s ease-in-out infinite' }}
            />
          </span>
        </div>
      </div>
    </div>
  );
};
