import React from 'react';

/**
 * Maha Shivratri — Peaceful, Majestic Sacred Composition:
 * - Layered snow-dusted Himalayan mountain silhouettes + distant temple Shikhara spire
 * - Grand symmetrical handcrafted silver-steel Trishul with lotus collar
 * - Properly proportioned Damru gently swinging on sacred red-gold mauli cord
 * - Curved Rudraksha bead mala arc accent
 * - Glowing crescent moon, soft cosmic mist & gentle divine light rays
 */
export const MahaShivratriScene: React.FC = () => {
  const rudrakshaCount = 11;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute w-0 h-0">
        <defs>
          <linearGradient id="msSteel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="45%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id="msDamru" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <radialGradient id="msRay" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#6366F1" stopOpacity="0.08" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
      </svg>

      {/* Soft Divine Light Aura */}
      <div className="absolute top-12 right-2 w-72 h-72 rounded-full" style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)' }} />
      <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl" />

      {/* Luminous Crescent Moon (top-left) */}
      <svg className="absolute top-8 left-5 w-16 h-16 opacity-90 drop-shadow-[0_0_20px_rgba(226,232,240,0.7)]" viewBox="0 0 80 80">
        <path d="M52 10 A28 28 0 1 0 68 58 A22 22 0 1 1 52 10 Z" fill="#F1F5F9" />
      </svg>

      {/* Subtle Sacred Halo Ring */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-68 h-68 opacity-[0.12]"
        style={{ animation: 'festSpinSlow 64s linear infinite' }}
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="88" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="100" cy="100" r="68" stroke="#E2E8F0" strokeWidth="0.9" />
      </svg>

      {/* Rudraksha Bead Mala Curved Arc (top-left corner accent) */}
      <svg className="absolute top-0 left-0 w-36 h-24 opacity-45" viewBox="0 0 150 96" fill="none">
        <path d="M-8 10 Q48 76, 126 10" stroke="#92400E" strokeWidth="1.4" />
        {Array.from({ length: rudrakshaCount }, (_, i) => {
          const t = (i + 0.5) / rudrakshaCount;
          const x = (1 - t) * (1 - t) * -8 + 2 * (1 - t) * t * 48 + t * t * 126;
          const y = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * 76 + t * t * 10;
          return <circle key={i} cx={x} cy={y} r="4.5" fill="#92400E" stroke="#FBBF24" strokeWidth="0.7" />;
        })}
      </svg>

      {/* Crisp Symmetrical Handcrafted Trishul + Swinging Damru (right edge) */}
      <svg
        className="absolute bottom-14 right-1 w-32 h-[340px] opacity-85 drop-shadow-[0_0_16px_rgba(56,189,248,0.45)]"
        viewBox="0 0 160 360"
        fill="none"
      >
        <rect x="76.5" y="48" width="7" height="304" rx="3.5" fill="url(#msSteel)" />
        <path d="M80 8 L92 42 L80 62 L68 42 Z" fill="url(#msSteel)" stroke="#E0F2FE" strokeWidth="1.2" strokeLinejoin="round" />
        <line x1="80" y1="12" x2="80" y2="58" stroke="#38BDF8" strokeWidth="1" opacity="0.85" />
        <path d="M80 112 C42 112, 26 84, 34 44 C36 35, 31 28, 25 26 C35 28, 46 38, 44 58 C42 82, 54 100, 80 100 Z" fill="url(#msSteel)" stroke="#E0F2FE" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M80 112 C118 112, 134 84, 126 44 C124 35, 129 28, 135 26 C125 28, 114 38, 116 58 C118 82, 106 100, 80 100 Z" fill="url(#msSteel)" stroke="#E0F2FE" strokeWidth="0.9" strokeLinejoin="round" />
        <rect x="69" y="106" width="22" height="8" rx="4" fill="#FBBF24" stroke="#FFFBEB" strokeWidth="1" />
        <circle cx="80" cy="110" r="3" fill="#EA580C" />

        {/* Gently Swinging Damru */}
        <g style={{ transformOrigin: '80px 146px', animation: 'festSwayGentle 4s ease-in-out infinite' }}>
          <g transform="translate(80, 154) rotate(-14)">
            <path d="M-30 -18 L-2 -3 L-2 3 L-30 18 Z" fill="url(#msDamru)" stroke="#FDE68A" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M30 -18 L2 -3 L2 3 L30 18 Z" fill="url(#msDamru)" stroke="#FDE68A" strokeWidth="1.4" strokeLinejoin="round" />
            <ellipse cx="-30" cy="0" rx="4" ry="18" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.2" />
            <ellipse cx="30" cy="0" rx="4" ry="18" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.2" />
            <path d="M-28 -14 L28 -14 M-28 14 L28 14" stroke="#FEF08A" strokeWidth="1" opacity="0.85" />
            <rect x="-5.5" y="-8" width="11" height="16" rx="3" fill="#DC2626" stroke="#FBBF24" strokeWidth="1.4" />
            <line x1="0" y1="6" x2="-14" y2="26" stroke="#FDE68A" strokeWidth="1.4" />
            <circle cx="-14" cy="26" r="3" fill="#FBBF24" />
            <line x1="0" y1="6" x2="14" y2="26" stroke="#FDE68A" strokeWidth="1.4" />
            <circle cx="14" cy="26" r="3" fill="#FBBF24" />
          </g>
        </g>

        <path d="M70 218 H90 M70 225 H90 M70 232 H90" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
        <circle cx="80" cy="225" r="2.8" fill="#EF4444" />
      </svg>

      {/* Snow-Dusted Himalayan Mountains & Distant Temple Spire Horizon */}
      <svg className="absolute bottom-0 left-0 w-full h-32 opacity-75" viewBox="0 0 420 128" preserveAspectRatio="none">
        <path d="M0 128 V86 L62 42 L134 88 L210 26 L288 86 L354 48 L420 82 V128 Z" fill="#1E293B" />
        {/* Snow Caps */}
        <path d="M210 26 L184 50 L200 46 L210 56 L222 44 L236 52 Z" fill="#E2E8F0" opacity="0.65" />
        <path d="M62 42 L44 60 L58 55 L64 62 L78 56 Z" fill="#CBD5E1" opacity="0.5" />
        {/* Distant Temple Shikhara Silhouette */}
        <g transform="translate(88, 72)" fill="#0F172A">
          <path d="M-12 56 V24 L0 4 L12 24 V56 Z" />
          <line x1="0" y1="-4" x2="0" y2="6" stroke="#FBBF24" strokeWidth="1.8" />
          <circle cx="0" cy="-4" r="2" fill="#FBBF24" />
        </g>
        {/* Low Cosmic Mist */}
        <rect x="0" y="96" width="420" height="32" fill="url(#msRay)" />
      </svg>

      {/* Calm Rising Sacred Stardust */}
      {[12, 28, 48, 66, 84].map((left, i) => (
        <span
          key={i}
          className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-cyan-200/75"
          style={{
            left: `${left}%`,
            animation: `festFloatUp ${10 + i * 1.4}s linear ${-i * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
};
