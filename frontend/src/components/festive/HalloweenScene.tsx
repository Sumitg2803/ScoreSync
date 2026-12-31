import React from 'react';

/**
 * Halloween / Spooky Night:
 * - Intricate corner cobwebs with a dangling spider sliding down & climbing up
 * - Giant glowing full moon with flapping bat silhouettes swooping past
 * - Carved glowing Jack-o'-Lantern pumpkins flickering along the bottom edge
 */
export const HalloweenScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Giant Glowing Full Moon */}
      <div className="absolute top-12 right-8 w-24 h-24 rounded-full bg-amber-100/90 shadow-[0_0_45px_rgba(253,230,138,0.65)]" />

      {/* Corner Cobweb (Top-Left) */}
      <svg className="absolute top-0 left-0 w-32 h-32 opacity-45" viewBox="0 0 120 120" fill="none">
        <line x1="0" y1="0" x2="120" y2="18" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="0" y1="0" x2="108" y2="62" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="0" y1="0" x2="62" y2="108" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="0" y1="0" x2="18" y2="120" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M28 4 Q24 22, 4 28" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M56 8 Q48 44, 8 56" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M84 12 Q68 64, 12 84" stroke="#CBD5E1" strokeWidth="1" />
      </svg>

      {/* Dangling Spider sliding down & back up */}
      <div
        className="absolute top-0 left-12 flex flex-col items-center opacity-80"
        style={{ animation: 'festSpiderDrop 5s ease-in-out infinite' }}
      >
        <div className="w-[1px] h-16 bg-slate-300/70" />
        <svg width="20" height="18" viewBox="0 0 24 20">
          <circle cx="12" cy="10" r="5" fill="#09090B" stroke="#A855F7" strokeWidth="1" />
          <path d="M7 8 L2 4 M7 10 L1 10 M7 12 L2 16 M17 8 L22 4 M17 10 L23 10 M17 12 L22 16" stroke="#09090B" strokeWidth="1.5" />
          <circle cx="10.5" cy="9" r="1" fill="#84CC16" />
          <circle cx="13.5" cy="9" r="1" fill="#84CC16" />
        </svg>
      </div>

      {/* Flapping Bat Silhouettes swooping past the Moon */}
      {[14, 24].map((topPct, i) => (
        <div
          key={i}
          className="absolute left-0"
          style={{
            top: `${topPct}%`,
            animation: `festBatFly ${9 + i * 3}s linear ${-i * 4}s infinite`,
          }}
        >
          <svg
            width={34 - i * 6}
            height={18}
            viewBox="0 0 48 24"
            style={{ animation: 'festBatFlap 0.35s ease-in-out infinite' }}
          >
            <path
              d="M24 12 C18 4, 8 4, 2 10 C8 12, 12 16, 16 14 C18 18, 22 18, 24 20 C26 18, 30 18, 32 14 C36 16, 40 12, 46 10 C40 4, 30 4, 24 12 Z"
              fill="#09090B"
            />
          </svg>
        </div>
      ))}

      {/* Glowing Fog along Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-purple-950/60 via-orange-950/20 to-transparent" />

      {/* Carved Glowing Jack-o'-Lantern Pumpkins */}
      <svg className="absolute bottom-2 left-3 w-16 h-14 opacity-90" viewBox="0 0 64 56">
        <rect x="29" y="2" width="6" height="10" rx="2" fill="#15803D" />
        <ellipse cx="32" cy="34" rx="26" ry="20" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
        <polygon points="20,26 26,32 16,32" fill="#FEF08A" style={{ animation: 'festFlicker 2.2s infinite' }} />
        <polygon points="44,26 48,32 38,32" fill="#FEF08A" style={{ animation: 'festFlicker 2.2s infinite' }} />
        <path d="M18 40 Q32 48, 46 40 L42 44 L36 42 L32 46 L28 42 L22 44 Z" fill="#FEF08A" />
      </svg>
      <svg className="absolute bottom-2 right-4 w-12 h-11 opacity-85" viewBox="0 0 64 56">
        <rect x="29" y="2" width="6" height="10" rx="2" fill="#166534" />
        <ellipse cx="32" cy="34" rx="26" ry="20" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
        <polygon points="20,26 26,32 16,32" fill="#FDE047" style={{ animation: 'festFlicker 2.8s infinite' }} />
        <polygon points="44,26 48,32 38,32" fill="#FDE047" style={{ animation: 'festFlicker 2.8s infinite' }} />
        <path d="M20 40 Q32 47, 44 40" stroke="#FDE047" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};
