import React, { useState } from 'react';
import { Lock, Delete, Fingerprint, X, ShieldAlert } from 'lucide-react';

interface PINPadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  correctPIN?: string;
  title?: string;
  subtitle?: string;
}

export const PINPadModal: React.FC<PINPadModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  correctPIN = '1234',
  title = 'Authorize Transaction',
  subtitle = 'Enter your 4-digit Kudi Transaction PIN to confirm',
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError(false);

      if (newPin.length === 4) {
        if (newPin === correctPIN) {
          setTimeout(() => {
            setPin('');
            onSuccess();
          }, 200);
        } else {
          setTimeout(() => {
            setError(true);
            setPin('');
          }, 300);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleBiometric = () => {
    // Simulate biometric authorization
    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xs bg-[#042F2C] border border-teal-700/60 rounded-2xl p-6 text-white shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <p className="text-xs text-teal-200/80 mt-1">{subtitle}</p>
        </div>

        {/* Masked PIN Indicators */}
        <div className="flex justify-center gap-4 mb-6">
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  error
                    ? 'border-rose-500 bg-rose-500/20 animate-shake'
                    : isFilled
                    ? 'border-emerald-400 bg-emerald-400 shadow-[0_0_8px_#10B981]'
                    : 'border-teal-700 bg-teal-950'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-center text-xs text-rose-400 font-medium mb-4 flex items-center justify-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            Incorrect PIN. Default demo PIN is <strong>1234</strong>
          </p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="w-16 h-12 rounded-xl bg-teal-900/60 hover:bg-teal-800 text-xl font-bold text-white border border-teal-700/50 flex items-center justify-center transition-all active:scale-90"
            >
              {num}
            </button>
          ))}

          {/* Biometric shortcut */}
          <button
            onClick={handleBiometric}
            className="w-16 h-12 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 flex items-center justify-center transition-all active:scale-90"
            title="Use Biometrics (Face ID)"
          >
            <Fingerprint className="w-6 h-6" />
          </button>

          <button
            onClick={() => handleKeyPress('0')}
            className="w-16 h-12 rounded-xl bg-teal-900/60 hover:bg-teal-800 text-xl font-bold text-white border border-teal-700/50 flex items-center justify-center transition-all active:scale-90"
          >
            0
          </button>

          <button
            onClick={handleDelete}
            className="w-16 h-12 rounded-xl bg-teal-900/60 hover:bg-teal-800 text-teal-300 border border-teal-700/50 flex items-center justify-center transition-all active:scale-90"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        <p className="text-center text-[10px] text-teal-300/70">
          Demo PIN: <strong className="text-emerald-300">1234</strong> or tap Fingerprint icon
        </p>
      </div>
    </div>
  );
};
