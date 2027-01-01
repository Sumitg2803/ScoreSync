import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Heart, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TipPaidDetail {
  amountInr: number;
  supporterName?: string;
}

/**
 * Global playful "Payment Done / Thank You!" celebration modal.
 * Triggered identically for both in-page modal checkout AND mobile UPI redirect returns.
 */
export const PaymentThankYouModal: React.FC = () => {
  const [tip, setTip] = useState<TipPaidDetail | null>(null);

  useEffect(() => {
    const onTipPaid = (e: Event) => {
      const detail = (e as CustomEvent<TipPaidDetail>).detail;
      if (!detail) return;
      setTip(detail);
      try {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.55 },
        });
      } catch {
        // non-fatal
      }
    };

    window.addEventListener('scoresync-tip-paid', onTipPaid);
    return () => window.removeEventListener('scoresync-tip-paid', onTipPaid);
  }, []);

  return (
    <AnimatePresence>
      {tip && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={() => setTip(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-[32px] p-7 shadow-2xl border border-emerald-200 text-center relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 via-amber-400 to-purple-600" />

            <motion.div
              animate={{ scale: [1, 1.12, 1], rotate: [0, -6, 6, 0] }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20"
            >
              <CheckCircle2 className="w-12 h-12 stroke-[2.4]" />
            </motion.div>

            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-black uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Payment Done</span>
            </div>

            <h3 className="text-2xl font-black text-[#1E1B4B]">
              Thank You{tip.supporterName && tip.supporterName !== 'Anonymous' ? `, ${tip.supporterName}` : ''}! ❤️
            </h3>

            <p className="text-sm font-black text-emerald-600 mt-1">
              ₹{Number(tip.amountInr).toLocaleString('en-IN')} received
            </p>

            <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed max-w-[260px] mx-auto">
              Your generous support keeps ScoreSync 100% free and ad-free for every game night!
            </p>

            <button
              type="button"
              onClick={() => setTip(null)}
              className="mt-5 w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>Awesome!</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
