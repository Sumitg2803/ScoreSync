import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export const RoundSparkleOverlay: React.FC = () => {
  const roundCelebration = useGameStore((state) => state.roundCelebration);

  return (
    <AnimatePresence>
      {roundCelebration && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#0E0620]/85 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.05, opacity: 0 }}
            transition={{ type: 'spring', damping: 18, stiffness: 260 }}
            className="text-center space-y-3"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#4A10A8] via-[#7016E6] to-[#8625FF] flex items-center justify-center mx-auto shadow-2xl shadow-purple-500/50">
              <Sparkles className="w-10 h-10 text-amber-300 animate-spin" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight">
              Round {roundCelebration.roundNumber} Complete! ✨
            </h2>
            <p className="text-xs font-bold text-purple-200 uppercase tracking-widest">
              Updating Live Standings...
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
