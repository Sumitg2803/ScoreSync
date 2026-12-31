import React from 'react';

/**
 * Navratri / Durga Puja (Combined Celebration):
 * - Ornately painted mirror-work Dandiya sticks clacking in upper corners with impact sparks
 * - Intricate rotating multi-layer Garba mandala behind UI
 * - Hanging brass temple bells swinging along top center
 * - Durga Puja Alpona & blooming pink lotus floral motifs at bottom corners
 */
export const NavratriScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <linearGradient id="navBrass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>
      </svg>

      {/* Rotating Multi-Layer Garba Mandala */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 opacity-[0.17]"
        style={{ animation: 'festSpinSlow 44s linear infinite' }}
        viewBox="0 0 220 220"
        fill="none"
      >
        <circle cx="110" cy="110" r="96" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="8 6" />
        <circle cx="110" cy="110" r="76" stroke="#0D9488" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => (
          <ellipse
            key={deg}
            cx="110"
            cy="34"
            rx="11"
            ry="22"
            stroke="#EA580C"
            strokeWidth="1.6"
            transform={`rotate(${deg} 110 110)`}
          />
        ))}
        <circle cx="110" cy="110" r="32" stroke="#F59E0B" strokeWidth="2.2" />
      </svg>

      {/* Ornately Painted Mirror-Work Dandiya Sticks (Top-Left) */}
      <svg className="absolute top-3 left-1 w-26 h-26 opacity-90" viewBox="0 0 104 104" fill="none">
        <g style={{ transformOrigin: '52px 86px', animation: 'festDandiyaLeft 1.4s ease-in-out infinite' }}>
          <rect x="46" y="14" width="11" height="74" rx="5.5" fill="#DC2626" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M46 30 H57 M46 46 H57 M46 62 H57" stroke="#FDE047" strokeWidth="3" />
          <circle cx="51.5" cy="38" r="2.2" fill="#FFFFFF" />
          <circle cx="51.5" cy="54" r="2.2" fill="#FFFFFF" />
        </g>
        <g style={{ transformOrigin: '52px 86px', animation: 'festDandiyaRight 1.4s ease-in-out infinite' }}>
          <rect x="48" y="14" width="11" height="74" rx="5.5" fill="#0D9488" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M48 30 H59 M48 46 H59 M48 62 H59" stroke="#FDE047" strokeWidth="3" />
          <circle cx="53.5" cy="38" r="2.2" fill="#FFFFFF" />
          <circle cx="53.5" cy="54" r="2.2" fill="#FFFFFF" />
        </g>
        <circle cx="52" cy="22" r="9" fill="#FACC15" style={{ transformOrigin: '52px 22px', animation: 'festGlint 1.4s ease-in-out infinite' }} />
      </svg>

      {/* Ornately Painted Mirror-Work Dandiya Sticks (Top-Right) */}
      <svg className="absolute top-3 right-1 w-26 h-26 opacity-90 -scale-x-100" viewBox="0 0 104 104" fill="none">
        <g style={{ transformOrigin: '52px 86px', animation: 'festDandiyaLeft 1.6s ease-in-out -0.5s infinite' }}>
          <rect x="46" y="14" width="11" height="74" rx="5.5" fill="#EA580C" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M46 30 H57 M46 46 H57 M46 62 H57" stroke="#FDE047" strokeWidth="3" />
        </g>
        <g style={{ transformOrigin: '52px 86px', animation: 'festDandiyaRight 1.6s ease-in-out -0.5s infinite' }}>
          <rect x="48" y="14" width="11" height="74" rx="5.5" fill="#DB2777" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M48 30 H59 M48 46 H59 M48 62 H59" stroke="#FDE047" strokeWidth="3" />
        </g>
        <circle cx="52" cy="22" r="9" fill="#FACC15" style={{ transformOrigin: '52px 22px', animation: 'festGlint 1.6s ease-in-out -0.5s infinite' }} />
      </svg>

      {/* Swinging Brass Temple Bells along Top Center */}
      {[34, 50, 66].map((left, idx) => (
        <div
          key={idx}
          className="absolute top-0 origin-top opacity-80"
          style={{ left: `${left}%`, animation: `festBellSwing ${2.8 + idx * 0.4}s ease-in-out infinite` }}
        >
          <div className="w-[1.5px] h-7 bg-amber-600 mx-auto" />
          <svg width="20" height="22" viewBox="0 0 24 24">
            <path d="M12 2 C7 2, 5 7, 5 13 L2 18 H22 L19 13 C19 7, 17 2, 12 2 Z" fill="url(#navBrass)" stroke="#92400E" strokeWidth="1" />
            <circle cx="12" cy="20" r="2.5" fill="#78350F" />
          </svg>
        </div>
      ))}

      {/* Durga Puja Pink Lotus & Alpona Corner Motifs (Bottom-Left & Right) */}
      {[
        { cls: 'bottom-2 left-2', flip: '' },
        { cls: 'bottom-2 right-2', flip: '-scale-x-100' },
      ].map((pos, idx) => (
        <svg key={idx} className={`absolute ${pos.cls} ${pos.flip} w-20 h-16 opacity-80`} viewBox="0 0 88 68">
          <path d="M44 58 C24 58, 12 46, 8 32 C22 32, 34 40, 44 58 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1" />
          <path d="M44 58 C64 58, 76 46, 80 32 C66 32, 54 40, 44 58 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1" />
          <path d="M44 58 C28 42, 22 26, 26 16 C36 22, 42 36, 44 58 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="1" />
          <path d="M44 58 C60 42, 66 26, 62 16 C52 22, 46 36, 44 58 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="1" />
          <path d="M44 58 C34 36, 36 18, 44 8 C52 18, 54 36, 44 58 Z" fill="#DB2777" stroke="#831843" strokeWidth="1" />
          <ellipse cx="44" cy="58" rx="18" ry="4" fill="#15803D" />
        </svg>
      ))}
    </div>
  );
};
