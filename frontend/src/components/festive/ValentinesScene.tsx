import React from 'react';

/**
 * Valentine's Day:
 * - Hanging heart garland bunting draped across top edge
 * - Delicate rose stems & blooms tucked into bottom corners
 * - Glossy floating hearts drifting gently upward
 */
export const ValentinesScene: React.FC = () => {
  const garlandHearts = [12, 26, 40, 54, 68, 82];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top Hanging Heart Garland */}
      <svg className="absolute top-0 left-0 w-full h-24 opacity-80" viewBox="0 0 420 96" fill="none">
        <path d="M-5 8 Q210 52 425 8" stroke="#E11D48" strokeWidth="1.5" opacity="0.6" />
        {garlandHearts.map((pct, i) => {
          const x = (pct / 100) * 420;
          const y = 8 + Math.sin((pct / 100) * Math.PI) * 24;
          return (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <line x1="0" y1="0" x2="0" y2={12 + (i % 2) * 8} stroke="#FB7185" strokeWidth="1" />
              <path
                d="M0 24 C-10 14, -12 6, -5 6 C-2 6, 0 9, 0 11 C0 9, 2 6, 5 6 C12 6, 10 14, 0 24 Z"
                transform={`translate(0, ${8 + (i % 2) * 8})`}
                fill={i % 2 === 0 ? '#E11D48' : '#F43F5E'}
              />
            </g>
          );
        })}
      </svg>

      {/* Bottom Left & Right Rose Blooms */}
      <svg className="absolute bottom-0 left-0 w-28 h-28 opacity-70" viewBox="0 0 120 120" fill="none">
        <path d="M18 120 C24 85, 34 65, 48 45" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="32" cy="84" rx="14" ry="7" transform="rotate(-35 32 84)" fill="#22C55E" />
        <ellipse cx="44" cy="96" rx="12" ry="6" transform="rotate(20 44 96)" fill="#16A34A" />
        <circle cx="50" cy="40" r="18" fill="#E11D48" />
        <circle cx="46" cy="37" r="12" fill="#F43F5E" />
        <circle cx="50" cy="39" r="6" fill="#9F1239" />
      </svg>
      <svg className="absolute bottom-0 right-0 w-28 h-28 opacity-70 -scale-x-100" viewBox="0 0 120 120" fill="none">
        <path d="M18 120 C24 85, 34 65, 48 45" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="32" cy="84" rx="14" ry="7" transform="rotate(-35 32 84)" fill="#22C55E" />
        <circle cx="50" cy="40" r="17" fill="#FB7185" />
        <circle cx="46" cy="37" r="11" fill="#E11D48" />
        <circle cx="50" cy="39" r="5" fill="#881337" />
      </svg>

      {/* Glossy Rising Hearts */}
      {[10, 28, 48, 68, 86].map((left, idx) => (
        <svg
          key={idx}
          className="absolute bottom-0"
          style={{
            left: `${left}%`,
            animation: `festFloatUp ${8 + idx * 1.5}s ease-in-out ${-idx * 2.1}s infinite`,
          }}
          width={22 + (idx % 2) * 8}
          height={22 + (idx % 2) * 8}
          viewBox="0 0 24 24"
        >
          <path
            d="M12 21s-7.5-4.8-9.5-9C.6 8 3 4 7 4c2 0 3.7 1.1 5 2.9C13.3 5.1 15 4 17 4c4 0 6.4 4 4.5 8-2 4.2-9.5 9-9.5 9z"
            fill={idx % 2 === 0 ? '#F43F5E' : '#FB7185'}
            opacity="0.72"
          />
        </svg>
      ))}
    </div>
  );
};
