import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, X, Heart, User, ShieldCheck, Phone } from 'lucide-react';
import { apiRequest } from '../services/api';

interface SupportCoffeeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AmountPreset = '20' | '50' | '100' | '200' | 'custom';

function loadCashfreeSdk(): Promise<any> {
  return new Promise((resolve, reject) => {
    if ((window as any).Cashfree) {
      resolve((window as any).Cashfree);
      return;
    }
    const existing = document.querySelector('script[data-cashfree-sdk="v3"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve((window as any).Cashfree));
      existing.addEventListener('error', () => reject(new Error('Could not load Cashfree Checkout')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    script.async = true;
    script.dataset.cashfreeSdk = 'v3';
    script.onload = () => resolve((window as any).Cashfree);
    script.onerror = () => reject(new Error('Could not load Cashfree Checkout. Please check your connection.'));
    document.body.appendChild(script);
  });
}

export const SupportCoffeeModal: React.FC<SupportCoffeeModalProps> = ({ isOpen, onClose }) => {
  const [preset, setPreset] = useState<AmountPreset>('50');
  const [customAmount, setCustomAmount] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [supporterName, setSupporterName] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadCashfreeSdk().catch(() => {});
    }
  }, [isOpen]);

  const handleClose = () => {
    setMobileNumber('');
    setError('');
    onClose();
  };

  const amountInr =
    preset === 'custom' ? parseFloat(customAmount) : parseFloat(preset);
  const isValidAmount = !Number.isNaN(amountInr) && amountInr >= 1 && amountInr <= 50000;
  const isValidPhone = /^[6-9]\d{9}$/.test(mobileNumber);

  const handlePay = async () => {
    if (!isValidAmount) {
      setError('Please enter a valid amount (₹1 – ₹50,000).');
      return;
    }
    if (!isValidPhone) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    try {
      setIsBusy(true);
      setError('');

      const CashfreeFactory = await loadCashfreeSdk();
      if (!CashfreeFactory) {
        throw new Error('Payment checkout could not load. Please try again.');
      }

      const order = await apiRequest('/api/payments/create-tip-order', {
        method: 'POST',
        body: JSON.stringify({
          amount_inr: amountInr,
          customer_phone: mobileNumber,
          supporter_name: supporterName.trim() || undefined,
          return_url: window.location.origin,
        }),
      });

      const cashfree = CashfreeFactory({
        mode: order.env === 'sandbox' ? 'sandbox' : 'production',
      });

      const result = await cashfree.checkout({
        paymentSessionId: order.payment_session_id,
        redirectTarget: '_modal',
      });

      if (result?.error) {
        setError(result.error.message || 'Payment was cancelled or did not complete.');
        return;
      }

      const verifyRes = await apiRequest('/api/payments/verify-tip', {
        method: 'POST',
        body: JSON.stringify({
          order_id: order.order_id,
          supporter_name: supporterName.trim() || undefined,
        }),
      });

      if (verifyRes?.verified) {
        const finalName = verifyRes.supporter_name || supporterName.trim() || undefined;
        setCustomAmount('');
        setMobileNumber('');
        setSupporterName('');
        onClose();
        window.dispatchEvent(
          new CustomEvent('scoresync-tip-paid', {
            detail: { amountInr: verifyRes.amount_inr || amountInr, supporterName: finalName },
          })
        );
      } else {
        setError('Payment was cancelled or is still pending. No charge was confirmed.');
      }
    } catch (err: any) {
      setError(err.message || 'Could not start payment. Please try again.');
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
              onClick={handleClose}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5 pr-6">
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

              {/* Name Field (Above Mobile Number — still optional on backend) */}
              <div className="space-y-1.5">
                <p className="text-[11px] leading-relaxed text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2 font-medium">
                  You are giving financial support to grow ScoreSync more. Please let us know your good name — we never disclose anyone&apos;s name.
                </p>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={60}
                    value={supporterName}
                    onChange={(e) => setSupporterName(e.target.value)}
                    placeholder="Your good name"
                    className="w-full bg-slate-50 pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>
              </div>

              {/* Mandatory Real Mobile Number (Below Name — NEVER stored by ScoreSync) */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3" />
                  <span className="pl-9 pr-1.5 text-xs font-bold text-slate-500 absolute left-0">+91</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobileNumber}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setMobileNumber(digits);
                      if (error) setError('');
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full bg-slate-50 pl-16 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-500/50 tracking-wide"
                  />
                </div>
                <p className="text-[10px] leading-snug text-slate-500 font-medium">
                  Required by Cashfree for UPI checkout — never disclosed or used for spam. Not even ScoreSync stores your mobile number.
                </p>
              </div>

              {error && (
                <p className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="button"
                disabled={isBusy || !isValidAmount || !isValidPhone}
                onClick={handlePay}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-black text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>{isBusy ? 'Opening Checkout...' : isValidAmount ? `Support ₹${amountInr}` : 'Enter Amount'}</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Secured by Cashfree • 100% optional</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
