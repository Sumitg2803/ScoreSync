import React from 'react';

/**
 * Diwali — Festival of Lights:
 * - Draped golden fairy-light jhalar curves twinkling across top
 * - Hanging star Kandil lantern in upper-right corner
 * - Rotating corner Rangoli mandala watermark
 * - Row of glowing earthenware Diyas along the bottom edge with flickering multi-layer flames
 */
export const DiwaliScene: React.FC = () => {
  const bulbs = [10, 22, 34, 46, 58, 70, 82, 94];
  const diyas = [14, 38, 62, 86];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Warm Golden Diya Horizon Glow */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-amber-500/25 via-orange-500/10 to-transparent" />

      {/* Top Fairy-Light Jhalar (String Lights) */}
      <svg className="absolute top-0 left-0 w-full h-16 opacity-90" viewBox="0 0 420 64" preserveAspectRatio="none">
        <path d="M0 6 Q105 42, 210 10 Q315 42, 420 6" stroke="#FBBF24" strokeWidth="1.5" fill="none" opacity="0.7" />
        {bulbs.map((pct, i) => {
          const x = (pct / 100) * 420;
          const y = 10 + Math.abs(Math.sin((pct / 100) * Math.PI * 2)) * 20;
          const colors = ['#FDE047', '#F97316', '#F43F5E', '#FBBF24'];
          return (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <line x1="0" y1="-2" x2="0" y2="8" stroke="#FDE68A" strokeWidth="1" />
              <circle
                cx="0"
                cy="11"
                r="4"
                fill={colors[i % colors.length]}
                style={{ animation: `festFlicker ${1.6 + (i % 3) * 0.4}s ease-in-out ${i * 0.2}s infinite` }}
              />
            </g>
          );
        })}
      </svg>

      {/* Hanging Kandil (Star Lantern) Top-Right */}
      <div
        className="absolute top-0 right-5 origin-top opacity-85"
        style={{ animation: 'festSwayGentle 3.8s ease-in-out infinite' }}
      >
        <div className="w-[1.5px] h-10 bg-amber-300 mx-auto" />
        <svg width="36" height="58" viewBox="0 0 40 64">
          <polygon points="20,2 36,18 20,34 4,18" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
          <circle cx="20" cy="18" r="6" fill="#FEF08A" />
          <line x1="12" y1="30" x2="8" y2="56" stroke="#F43F5E" strokeWidth="2" />
          <line x1="20" y1="34" x2="20" y2="62" stroke="#FDE047" strokeWidth="2.5" />
          <line x1="28" y1="30" x2="32" y2="56" stroke="#F43F5E" strokeWidth="2" />
        </svg>
      </div>

      {/* Rotating Rangoli Mandala Watermark (center) */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 opacity-[0.14]"
        style={{ animation: 'festSpinSlow 45s linear infinite' }}
        viewBox="0 0 200 200"
        fill="none"
      >
        {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => (
          <path
            key={deg}
            d="M100 100 Q84 52, 100 18 Q116 52, 100 100 Z"
            stroke="#FBBF24"
            strokeWidth="2"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
        <circle cx="100" cy="100" r="24" stroke="#F97316" strokeWidth="3" />
      </svg>

      {/* Row of Lit Earthenware Diyas along Bottom Edge */}
      {diyas.map((left, i) => (
        <div key={i} className="absolute bottom-1 -translate-x-1/2 opacity-90" style={{ left: `${left}%` }}>
          <svg width="42" height="36" viewBox="0 0 48 40">
            {/* Flickering Flame */}
            <g style={{ transformOrigin: '24px 18px', animation: `festFlicker ${1.3 + i * 0.25}s ease-in-out infinite` }}>
              <path d="M24 2 C30 10, 30 18, 24 20 C18 18, 18 10, 24 2 Z" fill="#F97316" />
              <path d="M24 7 C27 12, 27 17, 24 19 C21 17, 21 12, 24 7 Z" fill="#FEF08A" />
            </g>
            {/* Terracotta Diya Base */}
            <path d="M4 22 Q24 38, 44 22 Q34 26, 24 26 Q14 26, 4 22 Z" fill="#B45309" stroke="#F59E0B" strokeWidth="1.2" />
            <ellipse cx="24" cy="22" rx="18" ry="3.5" fill="#78350F" />
          </svg>
        </div>
      ))}
    </div>
  );
};
