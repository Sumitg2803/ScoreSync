import React from 'react';

/**
 * Birthday Theme (Room-Only Host Override):
 * - Triangular striped party bunting flags draped across top
 * - Illustrated frosted birthday cake with flickering candles tucked at bottom-right
 * - Glossy colorful balloons with curly strings rising gently
 */
export const BirthdayScene: React.FC = () => {
  const flags = ['#EC4899', '#FACC15', '#38BDF8', '#A855F7', '#22C55E', '#F97316', '#EC4899', '#38BDF8'];
  const balloons = [
    { left: '8%', color: '#EC4899', dur: '10s', delay: '0s' },
    { left: '26%', color: '#38BDF8', dur: '12s', delay: '-3s' },
    { left: '68%', color: '#FACC15', dur: '11s', delay: '-6s' },
    { left: '86%', color: '#A855F7', dur: '13s', delay: '-2s' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top Party Bunting Flags */}
      <svg className="absolute top-0 left-0 w-full h-16 opacity-90" viewBox="0 0 420 64" preserveAspectRatio="none">
        <path d="M0 8 Q210 34, 420 8" stroke="#64748B" strokeWidth="1.5" fill="none" />
        {flags.map((c, i) => {
          const x = 18 + i * 50;
          const y = 12 + Math.sin(((x) / 420) * Math.PI) * 12;
          return <polygon key={i} points={`${x - 16},${y} ${x + 16},${y} ${x},${y + 28}`} fill={c} />;
        })}
      </svg>

      {/* Glossy Rising Balloons */}
      {balloons.map((b, i) => (
        <div
          key={i}
          className="absolute bottom-0 opacity-80"
          style={{ left: b.left, animation: `festFloatUp ${b.dur} ease-in-out ${b.delay} infinite` }}
        >
          <svg width="36" height="68" viewBox="0 0 36 68">
            <ellipse cx="18" cy="20" rx="14" ry="18" fill={b.color} />
            <ellipse cx="13" cy="13" rx="3.5" ry="5" fill="#FFFFFF" opacity="0.45" />
            <polygon points="15,38 21,38 18,42" fill={b.color} />
            <path d="M18 42 Q12 52, 22 60 Q14 64, 18 68" stroke="#94A3B8" strokeWidth="1.2" fill="none" />
          </svg>
        </div>
      ))}

      {/* Illustrated Frosted Birthday Cake with Flickering Candles (bottom-right) */}
      <svg className="absolute bottom-2 right-3 w-24 h-24 opacity-90" viewBox="0 0 96 96">
        {/* Candles */}
        {[34, 48, 62].map((x, idx) => (
          <g key={x}>
            <rect x={x - 2.5} y="24" width="5" height="18" rx="1" fill={idx === 1 ? '#38BDF8' : '#EC4899'} />
            <path
              d={`M${x} 12 C${x + 4} 17, ${x + 4} 22, ${x} 24 C${x - 4} 22, ${x - 4} 17, ${x} 12 Z`}
              fill="#FACC15"
              style={{ transformOrigin: `${x}px 22px`, animation: `festFlicker ${1.2 + idx * 0.25}s infinite` }}
            />
          </g>
        ))}
        {/* Cake Base */}
        <rect x="14" y="54" width="68" height="32" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
        {/* Pink Frosting Drip */}
        <path
          d="M14 54 V46 Q14 40, 22 40 H74 Q82 40, 82 46 V54 Q74 64, 66 54 Q58 66, 48 54 Q38 66, 30 54 Q22 64, 14 54 Z"
          fill="#EC4899"
        />
        {/* Sprinkles */}
        <circle cx="30" cy="46" r="2" fill="#FFFFFF" />
        <circle cx="52" cy="45" r="2" fill="#FACC15" />
        <circle cx="68" cy="47" r="2" fill="#38BDF8" />
        <rect x="8" y="84" width="80" height="5" rx="2.5" fill="#E2E8F0" />
      </svg>
    </div>
  );
};
