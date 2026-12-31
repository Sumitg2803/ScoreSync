import React from 'react';

/**
 * Valentine's Day — Luxurious Blush & Rose Romance:
 * - Layered illustrated red & blush-pink roses (swirling shaded petals, serrated green leaves & stems)
 * - Swinging top heart garland with satin ribbon
 * - Delicate cupid arrow filigree accent
 * - Glossy floating translucent hearts & gently rotating falling rose petals
 */
export const ValentinesScene: React.FC = () => {
  const garlandHearts = [12, 26, 40, 54, 68, 82];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Swinging Hanging Heart Garland across top */}
      <svg className="absolute top-0 left-0 w-full h-24 opacity-88" viewBox="0 0 420 96" fill="none">
        <defs>
          <radialGradient id="valRedG" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="55%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>
          <radialGradient id="valPinkG" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FCE7F3" />
            <stop offset="55%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#BE185D" />
          </radialGradient>
        </defs>
        <path d="M-5 8 Q210 52, 425 8" stroke="#BE123C" strokeWidth="1.5" opacity="0.55" />
        {garlandHearts.map((pct, i) => {
          const x = (pct / 100) * 420;
          const y = 8 + Math.sin((pct / 100) * Math.PI) * 24;
          return (
            <g key={i} transform={`translate(${x}, ${y})`} style={{ transformOrigin: `${x}px ${y}px`, animation: `festSwayGentle ${3.4 + (i % 3) * 0.5}s ease-in-out infinite` }}>
              <line x1="0" y1="0" x2="0" y2={12 + (i % 2) * 8} stroke="#FB7185" strokeWidth="1" />
              <path d="M0 24 C-10 14, -12 6, -5 6 C-2 6, 0 9, 0 11 C0 9, 2 6, 5 6 C12 6, 10 14, 0 24 Z" transform={`translate(0, ${8 + (i % 2) * 8})`} fill={i % 2 === 0 ? 'url(#valRedG)' : 'url(#valPinkG)'} />
            </g>
          );
        })}
      </svg>

      {/* Delicate Cupid Arrow Filigree */}
      <svg className="absolute top-16 right-4 w-24 h-12 opacity-35 -rotate-12" viewBox="0 0 120 40" fill="none">
        <line x1="8" y1="20" x2="106" y2="20" stroke="#BE123C" strokeWidth="2" />
        <polygon points="114,20 100,13 100,27" fill="#E11D48" />
        <path d="M16 20 L4 11 M16 20 L4 29 M24 20 L12 11 M24 20 L12 29" stroke="#BE123C" strokeWidth="1.6" />
      </svg>

      {/* Open Mid-Left Layered Rose Bouquet */}
      <svg className="absolute top-[43%] -left-2 w-28 h-28 opacity-85" viewBox="0 0 130 130" fill="none">
        <defs>
          <radialGradient id="valRoseL" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="55%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>
        </defs>
        <path d="M18 130 C24 90, 36 68, 52 46" stroke="#15803D" strokeWidth="3.8" strokeLinecap="round" />
        <ellipse cx="30" cy="92" rx="15" ry="7.5" transform="rotate(-35 30 92)" fill="#22C55E" />
        <ellipse cx="48" cy="104" rx="13" ry="6.5" transform="rotate(20 48 104)" fill="#16A34A" />
        <circle cx="54" cy="42" r="20" fill="url(#valRoseL)" />
        <path d="M40 38 C42 26, 62 24, 68 38 C64 52, 46 56, 40 38 Z" fill="#F43F5E" opacity="0.85" />
        <path d="M46 40 C48 32, 58 32, 60 40 C58 48, 48 48, 46 40 Z" fill="#9F1239" opacity="0.7" />
        <circle cx="53" cy="40" r="4" fill="#FFE4E6" opacity="0.45" />
      </svg>

      {/* Open Mid-Right Blush Rose Bloom */}
      <svg className="absolute top-[44%] -right-2 w-26 h-26 opacity-85 -scale-x-100" viewBox="0 0 120 120" fill="none">
        <defs>
          <radialGradient id="valRoseR" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FCE7F3" />
            <stop offset="55%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#BE185D" />
          </radialGradient>
        </defs>
        <path d="M18 120 C24 84, 34 65, 48 45" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="32" cy="84" rx="14" ry="7" transform="rotate(-35 32 84)" fill="#22C55E" />
        <circle cx="50" cy="40" r="18" fill="url(#valRoseR)" />
        <circle cx="48" cy="39" r="11" fill="#F43F5E" opacity="0.7" />
        <circle cx="50" cy="39" r="5" fill="#9D174D" opacity="0.65" />
      </svg>

      {/* Glossy Rising Hearts */}
      {[10, 28, 48, 68, 86].map((left, idx) => (
        <svg key={idx} className="absolute bottom-0" style={{ left: `${left}%`, animation: `festFloatUp ${8.5 + idx * 1.4}s ease-in-out ${-idx * 2.1}s infinite` }} width={22 + (idx % 2) * 8} height={22 + (idx % 2) * 8} viewBox="0 0 24 24">
          <path d="M12 21s-7.5-4.8-9.5-9C.6 8 3 4 7 4c2 0 3.7 1.1 5 2.9C13.3 5.1 15 4 17 4c4 0 6.4 4 4.5 8-2 4.2-9.5 9-9.5 9z" fill={idx % 2 === 0 ? '#E11D48' : '#F472B6'} opacity="0.75" />
          <circle cx="7.5" cy="8.5" r="1.4" fill="#FFFFFF" opacity="0.65" />
        </svg>
      ))}
    </div>
  );
};
