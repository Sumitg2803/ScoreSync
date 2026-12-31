import React from 'react';

/**
 * Holi — Festival of Colors:
 * - Pure crisp white canvas so vibrant gulal splashes POP dramatically
 * - Organic paint-splatter SVGs actually splashing onto the screen with impact scale-pop, droplets & drips
 */
export const HoliScene: React.FC = () => {
  const splashes = [
    { top: '-12px', left: '-18px', size: 145, color: '#EC4899', delay: '0s', dur: '7s' },
    { top: '16px', right: '-24px', size: 130, color: '#06B6D4', delay: '-2.2s', dur: '7.5s' },
    { top: '34%', left: '-28px', size: 115, color: '#FACC15', delay: '-4.4s', dur: '8s' },
    { top: '52%', right: '-22px', size: 120, color: '#A855F7', delay: '-1.5s', dur: '7.2s' },
    { bottom: '-14px', left: '-14px', size: 150, color: '#22C55E', delay: '-3.5s', dur: '8.2s' },
    { bottom: '4px', right: '-18px', size: 140, color: '#F97316', delay: '-5.5s', dur: '7.8s' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {splashes.map((s, idx) => (
        <div
          key={idx}
          className="absolute origin-center"
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            bottom: s.bottom,
            width: s.size,
            height: s.size,
            animation: `festSplashPop ${s.dur} ease-out ${s.delay} infinite`,
          }}
        >
          <svg viewBox="0 0 120 120" className="w-full h-full">
            {/* Organic Splatter Core */}
            <path
              d="M60 18 C72 14, 78 28, 92 28 C104 28, 102 44, 96 54 C106 66, 98 84, 84 82 C78 96, 60 100, 50 90 C36 98, 22 86, 26 70 C14 62, 16 42, 30 38 C28 22, 46 16, 60 18 Z"
              fill={s.color}
              opacity="0.72"
            />
            {/* Flying Splash Droplets */}
            <circle cx="14" cy="24" r="5" fill={s.color} opacity="0.78" />
            <circle cx="106" cy="18" r="4.5" fill={s.color} opacity="0.8" />
            <circle cx="110" cy="86" r="5.5" fill={s.color} opacity="0.75" />
            <circle cx="18" cy="102" r="4" fill={s.color} opacity="0.75" />
            <circle cx="64" cy="6" r="3.5" fill={s.color} opacity="0.82" />
            {/* Tiny Paint Drip */}
            <rect
              x="56"
              y="88"
              width="5"
              height="24"
              rx="2.5"
              fill={s.color}
              opacity="0.68"
              style={{ transformOrigin: '58px 88px', animation: `festDrip ${s.dur} ease-in ${s.delay} infinite` }}
            />
          </svg>
        </div>
      ))}

      {/* Small Mid-Edge Gulal Puffs */}
      <div className="absolute top-[22%] left-[12%] w-10 h-10 rounded-full bg-fuchsia-400/25 blur-sm" />
      <div className="absolute top-[68%] right-[14%] w-12 h-12 rounded-full bg-cyan-400/25 blur-sm" />
      <div className="absolute top-[42%] right-[18%] w-9 h-9 rounded-full bg-yellow-400/30 blur-sm" />
    </div>
  );
};
