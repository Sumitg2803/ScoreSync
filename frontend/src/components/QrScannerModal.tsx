import React, { useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X } from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
}) => {
  const [camError, setCamError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setCamError('');
    let isCancelled = false;
    let isRunning = false;
    const html5QrCode = new Html5Qrcode('qr-reader-region');

    html5QrCode
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          if (isCancelled) return;
          isCancelled = true;
          if (isRunning) {
            isRunning = false;
            html5QrCode
              .stop()
              .then(() => html5QrCode.clear())
              .catch(() => {})
              .finally(() => onScanSuccess(decodedText));
          } else {
            onScanSuccess(decodedText);
          }
        },
        () => {
          // Ignore per-frame scan misses
        }
      )
      .then(() => {
        isRunning = true;
        if (isCancelled) {
          isRunning = false;
          html5QrCode.stop().catch(() => {});
        }
      })
      .catch((err: any) => {
        if (!isCancelled) {
          setCamError(err?.message || 'Unable to open back camera. Please allow camera permission.');
        }
      });

    return () => {
      isCancelled = true;
      if (isRunning) {
        isRunning = false;
        html5QrCode
          .stop()
          .then(() => html5QrCode.clear())
          .catch(() => {});
      }
    };
  }, [isOpen, onScanSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl p-5 relative flex flex-col shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-base text-[#1E1B4B]">Scan Room QR Code</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-4">
          <div id="qr-reader-region" className="w-full min-h-[240px] bg-slate-950 overflow-hidden rounded-2xl" />
          {camError && (
            <p className="text-xs text-rose-600 font-semibold text-center mt-2">{camError}</p>
          )}
        </div>

        <p className="text-xs text-center text-slate-500 font-medium">
          Point your back camera at the Host&apos;s QR code to join automatically.
        </p>
      </div>
    </div>
  );
};
