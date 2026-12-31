import React from 'react';

interface FestiveLogoAccentProps {
  themeId: string;
}

/**
 * Selective, ultra-detailed UI-integrated decorative flourishes around the ScoreSync logo.
 * Never obscures the logo or any text — purely frames/tops the emblem with authentic craft.
 */
export const FestiveLogoAccent: React.FC<FestiveLogoAccentProps> = ({ themeId }) => {
  if (themeId === 'christmas') {
    // Plush angled red velvet Santa Hat perched playfully on the top-right corner of the logo
    return (
      <svg
        className="absolute -top-6 -right-4 w-16 h-14 z-20 pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)]"
        viewBox="0 0 80 68"
        fill="none"
        style={{ transformOrigin: '24px 52px', animation: 'festSwayGentle 4.2s ease-in-out infinite' }}
      >
        <defs>
          <linearGradient id="santaVelvet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id="santaFur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>
        {/* Hat velvet body */}
        <path
          d="M14 48 C18 22, 38 10, 62 24 C66 26, 68 34, 62 36 C54 34, 48 30, 44 46 Z"
          fill="url(#santaVelvet)"
          stroke="#7F1D1D"
          strokeWidth="0.8"
        />
        {/* Velvet highlight fold */}
        <path d="M22 40 C26 26, 38 20, 50 26" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
        {/* Fluffy white fur brim */}
        <path
          d="M10 48 Q18 42, 28 45 Q38 41, 48 45 Q52 49, 46 54 Q36 58, 26 55 Q14 58, 10 48 Z"
          fill="url(#santaFur)"
          stroke="#CBD5E1"
          strokeWidth="0.8"
        />
        {/* Fluffy white pom-pom */}
        <circle cx="66" cy="34" r="7.5" fill="url(#santaFur)" stroke="#CBD5E1" strokeWidth="0.8" />
        {/* Tiny holly leaf + berries accent */}
        <path d="M18 45 C12 40, 10 44, 15 47 Z" fill="#15803D" />
        <path d="M18 45 C22 39, 25 43, 20 47 Z" fill="#16A34A" />
        <circle cx="18" cy="46" r="2" fill="#B91C1C" />
      </svg>
    );
  }

  if (themeId === 'birthday') {
    // Striped foil birthday party cone hat perched on top-right of logo
    return (
      <svg
        className="absolute -top-7 right-0 w-12 h-14 z-20 pointer-events-none drop-shadow-md"
        viewBox="0 0 56 64"
        fill="none"
        style={{ transform: 'rotate(20deg)' }}
      >
        <defs>
          <linearGradient id="bdayCone" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <polygon points="28,8 6,54 50,54" fill="url(#bdayCone)" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="19" y1="26" x2="40" y2="34" stroke="#FDE047" strokeWidth="3.5" />
        <line x1="12" y1="40" x2="46" y2="48" stroke="#FFFFFF" strokeWidth="3" opacity="0.85" />
        <circle cx="28" cy="7" r="5" fill="#FACC15" stroke="#FFF" strokeWidth="1" />
      </svg>
    );
  }

  if (themeId === 'new_year') {
    // Subtle shimmering champagne-gold starburst crown halo around logo
    return (
      <div className="absolute -inset-4 z-0 pointer-events-none rounded-full bg-gradient-to-tr from-amber-300/35 via-yellow-200/20 to-sky-300/25 blur-xl animate-pulse" />
    );
  }

  if (themeId === 'diwali') {
    // Radiant lotus-gold diya aura behind logo
    return (
      <div className="absolute -inset-5 z-0 pointer-events-none rounded-full bg-gradient-to-tr from-amber-500/40 via-orange-400/25 to-rose-500/20 blur-xl" />
    );
  }

  if (themeId === 'holi') {
    // Soft multi-color gulal halo ring peeking gently behind logo
    return (
      <div className="absolute -inset-5 z-0 pointer-events-none rounded-full bg-gradient-to-tr from-pink-400/35 via-yellow-300/30 to-cyan-400/35 blur-xl" />
    );
  }

  if (themeId === 'maha_shivratri' || themeId === 'ganesh_chaturthi') {
    const color = themeId === 'maha_shivratri' ? 'from-cyan-400/30 via-indigo-400/20 to-white/15' : 'from-amber-400/35 via-orange-400/25 to-yellow-200/20';
    return (
      <div className={`absolute -inset-5 z-0 pointer-events-none rounded-full bg-gradient-to-tr ${color} blur-xl`} />
    );
  }

  if (themeId === 'maharashtra_day') {
    return (
      <div className="absolute -inset-5 z-0 pointer-events-none rounded-full bg-gradient-to-tr from-orange-500/35 via-amber-400/25 to-orange-300/20 blur-xl" />
    );
  }

  return null;
};
