import React from 'react';

/**
 * Raksha Bandhan:
 * - Ornate illustrated Rakhis tucked cleanly into both upper corners
 *   (braided red-gold threads stretching from edges into detailed floral/kundan medallions + swaying silk tassels)
 */
export const RakshaBandhanScene: React.FC = () => {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top-Left Ornate Rakhi */}
      <svg className="absolute top-6 left-0 w-36 h-36 opacity-85" viewBox="0 0 150 150" fill="none">
        {/* Braided Red-Gold Thread from edge */}
        <path d="M0 34 Q40 24, 72 44" stroke="#BE123C" strokeWidth="5" />
        <path d="M0 34 Q40 24, 72 44" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 5" />
        {/* Tassel hanging below medallion */}
        <g style={{ transformOrigin: '72px 62px', animation: 'festSwayGentle 3.2s ease-in-out infinite' }}>
          <line x1="72" y1="62" x2="72" y2="96" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="72" cy="80" r="4" fill="#FBBF24" />
          <polygon points="72,94 64,116 80,116" fill="#E11D48" />
        </g>
        {/* Floral Kundan Medallion */}
        <g transform="translate(72, 44)">
          {petals.map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-16"
              rx="6"
              ry="10"
              fill={deg % 90 === 0 ? '#E11D48' : '#F59E0B'}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="10" fill="#FDE047" stroke="#9F1239" strokeWidth="2" />
          <circle cx="0" cy="0" r="4.5" fill="#BE123C" />
        </g>
      </svg>

      {/* Top-Right Ornate Rakhi (mirrored) */}
      <svg className="absolute top-6 right-0 w-36 h-36 opacity-85 -scale-x-100" viewBox="0 0 150 150" fill="none">
        <path d="M0 34 Q40 24, 72 44" stroke="#7C3AED" strokeWidth="5" />
        <path d="M0 34 Q40 24, 72 44" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 5" />
        <g style={{ transformOrigin: '72px 62px', animation: 'festSwayGentle 3.8s ease-in-out -0.6s infinite' }}>
          <line x1="72" y1="62" x2="72" y2="96" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="72" cy="80" r="4" fill="#FDE047" />
          <polygon points="72,94 64,116 80,116" fill="#7C3AED" />
        </g>
        <g transform="translate(72, 44)">
          {petals.map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-16"
              rx="6"
              ry="10"
              fill={deg % 90 === 0 ? '#7C3AED' : '#FBBF24'}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="10" fill="#FDE047" stroke="#5B21B6" strokeWidth="2" />
          <circle cx="0" cy="0" r="4.5" fill="#7C3AED" />
        </g>
      </svg>

      {/* Soft Gold Shimmer Dots */}
      {[18, 42, 66, 84].map((left, i) => (
        <span
          key={i}
          className="absolute bottom-0 w-2 h-2 rounded-full bg-amber-400/60"
          style={{
            left: `${left}%`,
            animation: `festFloatUp ${9 + i * 1.4}s ease-in-out ${-i * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
