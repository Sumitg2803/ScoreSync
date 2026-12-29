import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, X, CheckCircle2, Heart, User } from 'lucide-react';
import { apiRequest } from '../services/api';

interface SupportCoffeeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AmountPreset = '20' | '50' | '100' | '200' | 'custom';

export const SupportCoffeeModal: React.FC<SupportCoffeeModalProps> = ({ isOpen, onClose }) => {
  const [preset, setPreset] = useState<AmountPreset>('50');
  const [customAmount, setCustomAmount] = useState('');
  const [supporterName, setSupporterName] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isThankYou, setIsThankYou] = useState(false);
  const [error, setError] = useState('');

  const amountInr =
    preset === 'custom' ? parseInt(customAmount, 10) : parseInt(preset, 10);
  const isValidAmount = !Number.isNaN(amountInr) && amountInr >= 1 && amountInr <= 50000;

  const handlePay = async () => {
    if (!isValidAmount) {
      setError('Please enter a valid amount (₹1 – ₹50,000).');
      return;
    }

    const RazorpayCtor = (window as any).Razorpay;
    if (!RazorpayCtor) {
      setError('Payment window could not load. Please check your internet connection.');
      return;
    }

    try {
      setIsBusy(true);
      setError('');
      const order = await apiRequest('/api/payments/create-tip-order', {
        method: 'POST',
        body: JSON.stringify({
          amount_inr: amountInr,
          supporter_name: supporterName.trim() || undefined,
        }),
      });

      const rzp = new RazorpayCtor({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'ScoreSync',
        description: `Buy Me a Coffee (₹${amountInr})`,
        order_id: order.order_id,
        prefill: {
          name: supporterName.trim() || undefined,
        },
        theme: {
          color: '#7016E6',
        },
        handler: async (response: any) => {
          try {
            await apiRequest('/api/payments/verify-tip', {
              method: 'POST',
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amount_inr: amountInr,
                supporter_name: supporterName.trim() || undefined,
              }),
            });
            setIsThankYou(true);
            setTimeout(() => {
              setIsThankYou(false);
              setCustomAmount('');
              onClose();
            }, 2500);
          } catch (err: any) {
            setError(err.message || 'Payment verification failed.');
          }
        },
      });

      rzp.on('payment.failed', (resp: any) => {
        setError(resp?.error?.description || 'Payment was cancelled or failed.');
      });

      rzp.open();
    } catch (err: any) {
      setError(err.message || 'Could not start payment.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 15 }}
            className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-purple-100 relative overflow-hidden text-left"
          >
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600" />

            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {isThankYou ? (
              <div className="py-8 text-center flex flex-col items-center justify-center">
                <CheckCircle2 className="w-14 h-14 text-emerald-500 animate-bounce mb-3 stroke-[2.2]" />
                <h3 className="text-xl font-black text-[#1E1B4B]">Thank You So Much! ❤️</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
                  Your support keeps ScoreSync 100% free and ad-free for every game night!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Coffee className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#1E1B4B]">Buy Me a Coffee</h3>
                    <p className="text-[11px] text-slate-500 font-semibold">
                      Voluntary support • UPI, GPay, PhonePe, Paytm &amp; Cards
                    </p>
                  </div>
                </div>

                {/* Amount Presets */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Choose Amount
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(['20', '50', '100', '200', 'custom'] as AmountPreset[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setPreset(opt);
                          setError('');
                        }}
                        className={`py-2 rounded-xl text-xs font-black border transition cursor-pointer ${
                          preset === opt
                            ? 'bg-purple-700 text-white border-purple-700 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-purple-50'
                        }`}
                      >
                        {opt === 'custom' ? 'Other' : `₹${opt}`}
                      </button>
                    ))}
                  </div>

                  {/* Custom input ONLY visible when Other is selected */}
                  {preset === 'custom' && (
                    <input
                      type="number"
                      min={1}
                      max={50000}
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter custom amount in ₹"
                      autoFocus
                      className="mt-2.5 w-full bg-slate-50 px-3.5 py-2.5 rounded-xl border border-purple-200 text-xs font-bold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  )}
                </div>

                {/* Supporter Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Your Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      maxLength={40}
                      value={supporterName}
                      onChange={(e) => setSupporterName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full bg-slate-50 pl-8 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-[#1E1B4B] font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-rose-500 font-semibold">{error}</p>}

                <button
                  type="button"
                  disabled={isBusy || !isValidAmount}
                  onClick={handlePay}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-700 text-white font-black text-xs shadow-md shadow-amber-500/25 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Heart className="w-3.5 h-3.5 fill-white" />
                  <span>
                    {isBusy
                      ? 'Opening Razorpay...'
                      : isValidAmount
                      ? `Send ₹${amountInr} via Razorpay`
                      : 'Enter Amount'}
                  </span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
