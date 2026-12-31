import React, { useEffect, useRef } from 'react';

/**
 * New Year 2027:
 * - Hanging swinging foil 2-0-2-7 ornaments from top edge
 * - Animated "2026 -> eraser wipes away 6 -> reveals 7 (2027)" motif
 * - Curly metallic streamer ribbons from corners
 * - Real multi-stage rising fireworks canvas with gravity spark trails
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
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const palette = ['#FFD700', '#22D3EE', '#F472B6', '#C084FC', '#FDE68A', '#FFFFFF'];

    const launch = () => {
      rockets.push({
        x: canvas.width * (0.14 + Math.random() * 0.72),
        y: canvas.height + 10,
        vy: -(5.2 + Math.random() * 2.4),
        targetY: canvas.height * (0.14 + Math.random() * 0.34),
        color: palette[Math.floor(Math.random() * palette.length)],
        trail: [],
      });
    };

    const explode = (r: Rocket) => {
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
        const spd = 1.4 + Math.random() * 3.1;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          alpha: 1,
          color: Math.random() > 0.3 ? r.color : '#FFFFFF',
          size: 1.8 + Math.random() * 2.2,
        });
      }
    };

    let tickCount = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tickCount++;
      if (tickCount % 52 === 10 || (tickCount === 1)) launch();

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
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();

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
        s.alpha -= 0.014;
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
    { d: '2', left: '12%', len: 30, delay: '0s', color: '#FDE047' },
    { d: '0', left: '34%', len: 42, delay: '0.4s', color: '#22D3EE' },
    { d: '2', left: '60%', len: 36, delay: '0.8s', color: '#F472B6' },
    { d: '7', left: '82%', len: 48, delay: '0.2s', color: '#FBBF24' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Multi-stage Fireworks Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90" />

      {/* Hanging Metallic Ribbons on Top Corners */}
      <svg className="absolute top-0 left-0 w-24 h-44 opacity-75" viewBox="0 0 100 180" fill="none">
        <path d="M10 0 C25 25, -5 45, 22 70 C40 90, 5 110, 20 140" stroke="#FFD700" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 0 C15 30, 48 52, 26 84 C12 104, 42 126, 28 158" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg className="absolute top-0 right-0 w-24 h-44 opacity-75 -scale-x-100" viewBox="0 0 100 180" fill="none">
        <path d="M10 0 C25 25, -5 45, 22 70 C40 90, 5 110, 20 140" stroke="#F472B6" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 0 C15 30, 48 52, 26 84 C12 104, 42 126, 28 158" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {/* Hanging Swinging 2-0-2-7 Foil Ornaments */}
      {hangingDigits.map((item, idx) => (
        <div
          key={idx}
          className="absolute top-0 origin-top flex flex-col items-center opacity-70"
          style={{
            left: item.left,
            animation: `festSway ${3.4 + idx * 0.5}s ease-in-out ${item.delay} infinite`,
          }}
        >
          <div className="w-[1.5px] bg-gradient-to-b from-amber-300/80 to-white/40" style={{ height: item.len }} />
          <div
            className="text-2xl font-black leading-none drop-shadow-[0_0_12px_rgba(255,215,0,0.7)]"
            style={{ color: item.color }}
          >
            {item.d}
          </div>
        </div>
      ))}

      {/* Playful 2026 -> Eraser Wipe -> 2027 Animation at Bottom Horizon */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center justify-center opacity-85">
        <div className="relative px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-amber-300/35 flex items-center text-2xl font-black tracking-widest">
          <span className="text-amber-300">202</span>
          <span className="relative inline-block w-5 h-8 text-center">
            <span
              className="absolute inset-0 text-rose-300/90"
              style={{ animation: 'festEraseSix 7s ease-in-out infinite' }}
            >
              6
            </span>
            <span
              className="absolute inset-0 text-amber-300 drop-shadow-[0_0_10px_rgba(253,224,71,0.9)]"
              style={{ animation: 'festRevealSeven 7s ease-in-out infinite' }}
            >
              7
            </span>
            {/* Animated Eraser sweeping across 6 */}
            <span
              className="absolute -top-1 -left-1 w-5 h-6 rounded-sm bg-gradient-to-b from-pink-400 to-rose-500 border border-white/80 shadow-lg"
              style={{ animation: 'festEraserSweep 7s ease-in-out infinite' }}
            />
          </span>
        </div>
      </div>
    </div>
  );
};
