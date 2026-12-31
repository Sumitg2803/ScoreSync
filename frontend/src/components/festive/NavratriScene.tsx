import React from 'react';

/**
 * Navratri / Durga Puja:
 * - Crossed illustrated Dandiya sticks tilting/clacking in upper corners with sparkling hit glints
 * - Concentric rotating Garba/Rangoli mandala behind UI
 * - Hanging brass temple bells along top edge
 */
export const NavratriScene: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Rotating Garba Mandala behind layout */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 opacity-15"
        style={{ animation: 'festSpinSlow 42s linear infinite' }}
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="88" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="8 6" />
        <circle cx="100" cy="100" r="68" stroke="#0D9488" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => (
          <ellipse
            key={deg}
            cx="100"
            cy="32"
            rx="10"
            ry="20"
            stroke="#EA580C"
            strokeWidth="1.5"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
      </svg>

      {/* Clacking Crossed Dandiya Sticks (Top Left) */}
      <svg className="absolute top-4 left-2 w-24 h-24 opacity-85" viewBox="0 0 100 100" fill="none">
        <g style={{ transformOrigin: '50px 82px', animation: 'festDandiyaLeft 1.4s ease-in-out infinite' }}>
          <rect x="44" y="14" width="10" height="72" rx="5" fill="#DC2626" stroke="#FBBF24" strokeWidth="1.5" />
          <path d="M44 30 H54 M44 46 H54 M44 62 H54" stroke="#FDE047" strokeWidth="3" />
        </g>
        <g style={{ transformOrigin: '50px 82px', animation: 'festDandiyaRight 1.4s ease-in-out infinite' }}>
          <rect x="46" y="14" width="10" height="72" rx="5" fill="#0D9488" stroke="#FBBF24" strokeWidth="1.5" />
          <path d="M46 30 H56 M46 46 H56 M46 62 H56" stroke="#FDE047" strokeWidth="3" />
        </g>
        <circle
          cx="50"
          cy="22"
          r="9"
          fill="#FACC15"
          style={{ transformOrigin: '50px 22px', animation: 'festGlint 1.4s ease-in-out infinite' }}
        />
      </svg>

      {/* Clacking Crossed Dandiya Sticks (Top Right) */}
      <svg className="absolute top-4 right-2 w-24 h-24 opacity-85 -scale-x-100" viewBox="0 0 100 100" fill="none">
        <g style={{ transformOrigin: '50px 82px', animation: 'festDandiyaLeft 1.6s ease-in-out -0.5s infinite' }}>
          <rect x="44" y="14" width="10" height="72" rx="5" fill="#EA580C" stroke="#FBBF24" strokeWidth="1.5" />
          <path d="M44 30 H54 M44 46 H54 M44 62 H54" stroke="#FDE047" strokeWidth="3" />
        </g>
        <g style={{ transformOrigin: '50px 82px', animation: 'festDandiyaRight 1.6s ease-in-out -0.5s infinite' }}>
          <rect x="46" y="14" width="10" height="72" rx="5" fill="#DB2777" stroke="#FBBF24" strokeWidth="1.5" />
          <path d="M46 30 H56 M46 46 H56 M46 62 H56" stroke="#FDE047" strokeWidth="3" />
        </g>
        <circle
          cx="50"
          cy="22"
          r="9"
          fill="#FACC15"
          style={{ transformOrigin: '50px 22px', animation: 'festGlint 1.6s ease-in-out -0.5s infinite' }}
        />
      </svg>

      {/* Hanging Brass Bells along Top Center */}
      {[34, 50, 66].map((left, idx) => (
        <div
          key={idx}
          className="absolute top-0 origin-top opacity-75"
          style={{
            left: `${left}%`,
            animation: `festSway ${2.6 + idx * 0.4}s ease-in-out infinite`,
          }}
        >
          <div className="w-[1.5px] h-6 bg-amber-600 mx-auto" />
          <svg width="18" height="20" viewBox="0 0 24 24">
            <path d="M12 2 C7 2, 5 7, 5 13 L2 18 H22 L19 13 C19 7, 17 2, 12 2 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1" />
            <circle cx="12" cy="20" r="2.5" fill="#92400E" />
          </svg>
        </div>
      ))}
    </div>
  );
};
