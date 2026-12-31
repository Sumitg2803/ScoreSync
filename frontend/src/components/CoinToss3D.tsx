import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface CoinToss3DProps {
  hostName: string;
  playerName: string;
  isTossing: boolean;
  result?: 'host' | 'player' | null;
  startedAt?: string | null;
  onLanded?: () => void;
}

export const CoinToss3D: React.FC<CoinToss3DProps> = ({
  hostName,
  playerName,
  isTossing,
  result,
  startedAt,
  onLanded,
}) => {
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    if (!isTossing || !result) {
      setLanded(false);
      return;
    }
    const startMs = startedAt ? new Date(startedAt).getTime() : Date.now();
    const elapsed = Math.max(0, Date.now() - startMs);
    const remaining = Math.max(0, 5000 - elapsed);
    if (remaining === 0) {
      setLanded(true);
      onLanded?.();
      return;
    }
    setLanded(false);
    const t = setTimeout(() => {
      setLanded(true);
      onLanded?.();
    }, remaining);
    return () => clearTimeout(t);
  }, [isTossing, result, startedAt, onLanded]);

  // Final resting angle: 0deg shows Host side, 180deg shows Player side
  const finalY = result === 'player' ? 1980 : 1800; // 5 full spins + 0 or 180 deg

  return (
    <div className="flex flex-col items-center space-y-3 py-2">
      <div
        className="w-36 h-36 flex items-center justify-center"
        style={{ perspective: '950px' }}
      >
        {!isTossing ? (
          /* Slow continuous Y-axis idle rotation before Host presses Flip */
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: 'linear' }}
            className="relative w-32 h-32"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <CoinFace
              side="host"
              label={`${hostName} (Host)`}
              rotationY={0}
            />
            <CoinFace
              side="player"
              label={playerName}
              rotationY={180}
            />
          </motion.div>
        ) : (
          /* 5-second realistic X + Y axis flip physics with bounce arc */
          <motion.div
            key={startedAt || 'tossing'}
            initial={{ rotateY: 0, rotateX: 0, y: 0, scale: 1 }}
            animate={{
              rotateY: [0, finalY * 0.45, finalY * 0.82, finalY],
              rotateX: [0, 720, 1080, 1440],
              y: [0, -56, -24, 0],
              scale: [1, 1.18, 1.08, 1],
            }}
            transition={{
              duration: 5,
              times: [0, 0.35, 0.72, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative w-32 h-32"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <CoinFace
              side="host"
              label={`${hostName} (Host)`}
              rotationY={0}
            />
            <CoinFace
              side="player"
              label={playerName}
              rotationY={180}
            />
          </motion.div>
        )}
      </div>

      {isTossing && !landed && (
        <p className="text-xs font-black text-purple-700 animate-pulse">
          🪙 Flipping the Coin of Fate...
        </p>
      )}

      {isTossing && landed && result && (
        <div
          className={`px-4 py-2 rounded-2xl text-xs font-black border ${
            result === 'host'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
              : 'bg-indigo-50 border-indigo-400 text-indigo-800'
          }`}
        >
          🎉 Landed on:{' '}
          <strong>{result === 'host' ? `${hostName} (Host)` : playerName}</strong>!
        </div>
      )}
    </div>
  );
};

const CoinFace: React.FC<{
  side: 'host' | 'player';
  label: string;
  rotationY: number;
}> = ({ side, label, rotationY }) => {
  const isHostSide = side === 'host';
  return (
    <div
      className={`absolute inset-0 rounded-full flex flex-col items-center justify-center p-2.5 shadow-xl border-4 ${
        isHostSide
          ? 'bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 border-amber-200 text-[#1E1B4B]'
          : 'bg-gradient-to-br from-purple-500 via-indigo-600 to-violet-700 border-purple-300 text-white'
      }`}
      style={{
        transform: `rotateY(${rotationY}deg) translateZ(3px)`,
        backfaceVisibility: 'hidden',
      }}
    >
      <img
        src="/logo.png"
        alt="ScoreSync"
        className="w-8 h-8 object-contain mb-1 drop-shadow-sm"
      />
      <span className="text-[11px] font-black leading-tight text-center line-clamp-2 px-1">
        {label}
      </span>
    </div>
  );
};
