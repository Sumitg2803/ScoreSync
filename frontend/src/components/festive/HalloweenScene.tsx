import React from 'react';

/**
 * Halloween — Cinematic Spooky Twilight Night:
 * - Detailed cratered giant full moon + subtle distant lightning flash
 * - Haunted Victorian house silhouette with glowing arched windows & twisted bare tree
 * - Intricate corner cobweb with descending/climbing spider
 * - Wing-flapping bat silhouettes + drifting translucent ghost
 * - Flickering carved Jack-o'-Lantern pumpkins + creeping layered fog
 */
export const HalloweenScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Subtle Distant Lightning Flash */}
      <div
        className="absolute inset-0 bg-indigo-100 pointer-events-none"
        style={{ animation: 'festLightning 11s ease-in-out infinite' }}
      />

      {/* Giant Textured Cratered Full Moon */}
      <svg className="absolute top-10 right-6 w-24 h-24 opacity-92 drop-shadow-[0_0_40px_rgba(253,230,138,0.6)]" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r="42" fill="#FEF3C7" />
        <circle cx="34" cy="34" r="9" fill="#E5D5A3" opacity="0.5" />
        <circle cx="62" cy="54" r="12" fill="#E5D5A3" opacity="0.4" />
        <circle cx="42" cy="66" r="6" fill="#E5D5A3" opacity="0.45" />
      </svg>

      {/* Intricate Corner Cobweb (Top-Left) */}
      <svg className="absolute top-0 left-0 w-36 h-36 opacity-50" viewBox="0 0 130 130" fill="none">
        <line x1="0" y1="0" x2="126" y2="20" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="0" y1="0" x2="112" y2="66" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="0" y1="0" x2="66" y2="112" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="0" y1="0" x2="20" y2="126" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M30 4 Q26 24, 4 30" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M58 9 Q50 46, 9 58" stroke="#CBD5E1" strokeWidth="1" />
        <path d="M88 14 Q72 68, 14 88" stroke="#CBD5E1" strokeWidth="1" />
      </svg>

      {/* Dangling Spider sliding down & back up */}
      <div className="absolute top-0 left-12 flex flex-col items-center opacity-85" style={{ animation: 'festSpiderDrop 5.5s ease-in-out infinite' }}>
        <div className="w-[1px] h-16 bg-slate-300/75" />
        <svg width="20" height="18" viewBox="0 0 24 20">
          <circle cx="12" cy="10" r="5" fill="#09090B" stroke="#A855F7" strokeWidth="1" />
          <path d="M7 8 L2 4 M7 10 L1 10 M7 12 L2 16 M17 8 L22 4 M17 10 L23 10 M17 12 L22 16" stroke="#09090B" strokeWidth="1.5" />
          <circle cx="10.5" cy="9" r="1.1" fill="#84CC16" />
          <circle cx="13.5" cy="9" r="1.1" fill="#84CC16" />
        </svg>
      </div>

      {/* Flapping Bat Silhouettes swooping past Moon */}
      {[13, 23].map((topPct, i) => (
        <div key={i} className="absolute left-0" style={{ top: `${topPct}%`, animation: `festBatFly ${9 + i * 3}s linear ${-i * 4}s infinite` }}>
          <svg width={36 - i * 6} height={18} viewBox="0 0 48 24" style={{ animation: 'festBatFlap 0.34s ease-in-out infinite' }}>
            <path d="M24 12 C18 4, 8 4, 2 10 C8 12, 12 16, 16 14 C18 18, 22 18, 24 20 C26 18, 30 18, 32 14 C36 16, 40 12, 46 10 C40 4, 30 4, 24 12 Z" fill="#09090B" />
          </svg>
        </div>
      ))}

      {/* Subtle Drifting Ghost Silhouette */}
      <svg
        className="absolute top-[52%] left-4 w-12 h-14 opacity-25"
        style={{ animation: 'festSwayGentle 4.8s ease-in-out infinite' }}
        viewBox="0 0 48 56"
        fill="#F8FAFC"
      >
        <path d="M24 4 C12 4, 6 14, 6 26 V50 L12 44 L18 50 L24 44 L30 50 L36 44 L42 50 V26 C42 14, 36 4, 24 4 Z" />
        <circle cx="18" cy="22" r="2.8" fill="#09090B" />
        <circle cx="30" cy="22" r="2.8" fill="#09090B" />
      </svg>

      {/* Haunted Victorian House & Twisted Bare Tree Horizon */}
      <svg className="absolute bottom-0 left-0 w-full h-36 opacity-80" viewBox="0 0 420 144" preserveAspectRatio="none">
        {/* Hill */}
        <path d="M0 144 V108 Q110 82, 220 106 Q330 128, 420 96 V144 Z" fill="#09090B" />
        {/* Haunted House Silhouette */}
        <g transform="translate(150, 40)" fill="#09090B">
          <polygon points="0,34 26,6 52,34" />
          <rect x="6" y="34" width="40" height="44" />
          <polygon points="44,44 62,18 80,44" />
          <rect x="46" y="44" width="32" height="34" />
          {/* Warmly glowing windows */}
          <rect x="18" y="44" width="8" height="12" rx="4" fill="#FBBF24" style={{ animation: 'festFlicker 3.2s infinite' }} />
          <rect x="58" y="54" width="7" height="10" rx="3.5" fill="#F59E0B" style={{ animation: 'festFlicker 2.6s infinite' }} />
        </g>
        {/* Twisted Bare Tree */}
        <path d="M356 106 L360 56 M360 74 L344 58 M360 68 L378 52 M360 58 L352 40" stroke="#09090B" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>

      {/* Creeping Low Fog */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-purple-950/65 via-orange-950/20 to-transparent" />

      {/* Detailed Ribbed Jack-o'-Lantern Pumpkins */}
      <svg className="absolute bottom-2 left-3 w-18 h-16 opacity-95" viewBox="0 0 68 60">
        <rect x="31" y="2" width="6" height="11" rx="2" fill="#15803D" />
        <ellipse cx="34" cy="36" rx="28" ry="21" fill="#F97316" stroke="#9A3412" strokeWidth="1.8" />
        <ellipse cx="34" cy="36" rx="16" ry="21" fill="none" stroke="#C2410C" strokeWidth="1.2" opacity="0.6" />
        <polygon points="22,28 28,34 18,34" fill="#FEF08A" style={{ animation: 'festFlicker 2s infinite' }} />
        <polygon points="46,28 50,34 40,34" fill="#FEF08A" style={{ animation: 'festFlicker 2s infinite' }} />
        <path d="M18 42 Q34 50, 50 42 L45 46 L39 44 L34 48 L29 44 L23 46 Z" fill="#FEF08A" />
      </svg>
      <svg className="absolute bottom-2 right-4 w-13 h-12 opacity-90" viewBox="0 0 68 60">
        <rect x="31" y="2" width="6" height="11" rx="2" fill="#166534" />
        <ellipse cx="34" cy="36" rx="27" ry="20" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.8" />
        <polygon points="22,28 28,34 18,34" fill="#FDE047" style={{ animation: 'festFlicker 2.7s infinite' }} />
        <polygon points="46,28 50,34 40,34" fill="#FDE047" style={{ animation: 'festFlicker 2.7s infinite' }} />
        <path d="M22 42 Q34 48, 46 42" stroke="#FDE047" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};
