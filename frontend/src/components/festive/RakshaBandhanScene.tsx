import React from 'react';

/**
 * Raksha Bandhan — Premium Indian Textile & Jewellery Craft:
 * - Ultra-detailed traditional Rakhis tucked into both upper corners
 * - Braided crimson/purple & gold mauli threads stretching from screen edges
 * - Layered satin petals, pearl bead ring, sparkling kundan gem centerpiece
 * - Swaying silk & gold-bead latkan tassels
 */
export const RakshaBandhanScene: React.FC = () => {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  const pearls = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <radialGradient id="rbGold" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
          <radialGradient id="rbRuby" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="55%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>
        </defs>
      </svg>

      {/* Top-Left Ultra-Detailed Crimson & Kundan Rakhi */}
      <svg className="absolute top-6 left-0 w-40 h-40 opacity-92 drop-shadow-sm" viewBox="0 0 160 160" fill="none">
        {/* Braided Red-Gold Mauli Thread */}
        <path d="M0 36 Q42 24, 78 46" stroke="#9F1239" strokeWidth="6" />
        <path d="M0 36 Q42 24, 78 46" stroke="#FBBF24" strokeWidth="2.2" strokeDasharray="6 5" />
        {/* Pearl side beads */}
        <circle cx="32" cy="31" r="4" fill="#FFFBEB" stroke="#D97706" strokeWidth="0.9" />
        <circle cx="48" cy="34" r="3.5" fill="url(#rbGold)" />

        {/* Swaying Gold-Bead Latkan Tassel */}
        <g style={{ transformOrigin: '78px 66px', animation: 'festSwayGentle 3.3s ease-in-out infinite' }}>
          <line x1="78" y1="66" x2="78" y2="104" stroke="#D97706" strokeWidth="2" />
          <circle cx="78" cy="78" r="4.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="1" />
          <circle cx="78" cy="91" r="4" fill="url(#rbGold)" />
          <polygon points="78,100 68,126 88,126" fill="#E11D48" stroke="#FBBF24" strokeWidth="1" />
          <line x1="72" y1="126" x2="72" y2="132" stroke="#FBBF24" strokeWidth="1.5" />
          <line x1="78" y1="126" x2="78" y2="134" stroke="#FBBF24" strokeWidth="1.5" />
          <line x1="84" y1="126" x2="84" y2="132" stroke="#FBBF24" strokeWidth="1.5" />
        </g>

        {/* Detailed Kundan Medallion */}
        <g transform="translate(78, 46)">
          {petals.map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-19"
              rx="6.5"
              ry="11"
              fill={deg % 90 === 0 ? '#E11D48' : 'url(#rbGold)'}
              stroke="#FEF08A"
              strokeWidth="0.7"
              transform={`rotate(${deg})`}
            />
          ))}
          {pearls.map((deg) => (
            <circle
              key={deg}
              cx="0"
              cy="-13"
              r="2.4"
              fill="#FFFBEB"
              stroke="#B45309"
              strokeWidth="0.5"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="10.5" fill="url(#rbGold)" stroke="#881337" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="5.5" fill="url(#rbRuby)" />
          {/* Jewel glint sparkle */}
          <circle cx="-2" cy="-2" r="2" fill="#FFFFFF" style={{ animation: 'festFlicker 2.4s infinite' }} />
        </g>
      </svg>

      {/* Top-Right Ultra-Detailed Royal Purple & Pearl Rakhi */}
      <svg className="absolute top-6 right-0 w-40 h-40 opacity-92 -scale-x-100 drop-shadow-sm" viewBox="0 0 160 160" fill="none">
        <path d="M0 36 Q42 24, 78 46" stroke="#5B21B6" strokeWidth="6" />
        <path d="M0 36 Q42 24, 78 46" stroke="#FBBF24" strokeWidth="2.2" strokeDasharray="6 5" />
        <circle cx="34" cy="32" r="4" fill="#FFFBEB" stroke="#D97706" strokeWidth="0.9" />
        <g style={{ transformOrigin: '78px 66px', animation: 'festSwayGentle 3.8s ease-in-out -0.6s infinite' }}>
          <line x1="78" y1="66" x2="78" y2="104" stroke="#D97706" strokeWidth="2" />
          <circle cx="78" cy="80" r="4.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="1" />
          <polygon points="78,100 68,126 88,126" fill="#7C3AED" stroke="#FBBF24" strokeWidth="1" />
        </g>
        <g transform="translate(78, 46)">
          {petals.map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-19"
              rx="6.5"
              ry="11"
              fill={deg % 90 === 0 ? '#7C3AED' : 'url(#rbGold)'}
              stroke="#FEF08A"
              strokeWidth="0.7"
              transform={`rotate(${deg})`}
            />
          ))}
          {pearls.map((deg) => (
            <circle key={deg} cx="0" cy="-13" r="2.4" fill="#FFFBEB" stroke="#B45309" strokeWidth="0.5" transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="10.5" fill="url(#rbGold)" stroke="#4C1D95" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="5.5" fill="#6D28D9" />
          <circle cx="-2" cy="-2" r="2" fill="#FFFFFF" style={{ animation: 'festFlicker 2.8s infinite' }} />
        </g>
      </svg>

      {/* Soft Gold Shimmer Dust */}
      {[18, 42, 66, 84].map((left, i) => (
        <span
          key={i}
          className="absolute bottom-0 w-2 h-2 rounded-full bg-amber-400/65"
          style={{ left: `${left}%`, animation: `festFloatUp ${9 + i * 1.4}s ease-in-out ${-i * 2}s infinite` }}
        />
      ))}
    </div>
  );
};
