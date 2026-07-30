import React, { useState } from 'react';
import { Smartphone, Lock, Fingerprint, ArrowRight, ShieldCheck } from 'lucide-react';

interface AuthModalProps {
  onLoginSuccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onLoginSuccess }) => {
  const [phoneNumber, setPhoneNumber] = useState('08031234567');
  const [pin, setPin] = useState('1234');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || pin.length < 4) {
      setErrorMsg('Please enter a valid phone number and 4-digit PIN');
      return;
    }
    onLoginSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-slate-800 shadow-2xl relative text-center">
        {/* Logo */}
        <div className="inline-flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-xl bg-teal-800 text-white font-black flex items-center justify-center text-lg shadow-sm">
            K
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Kudi</h2>
        </div>
        <p className="text-xs font-semibold text-slate-500 mb-6">
          Your money, moved and grown — instantly.
        </p>

        <form onSubmit={handleLogin} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
                placeholder="08012345678"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">4-Digit Security PIN</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-lg font-mono tracking-widest text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
                placeholder="••••"
                required
              />
            </div>
          </div>

          {errorMsg && <p className="text-xs text-rose-500 font-semibold">{errorMsg}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
          >
            <span>Log In to Wallet</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-600">
          <button
            onClick={() => onLoginSuccess()}
            className="flex items-center gap-1.5 hover:text-teal-700 font-medium transition-colors"
          >
            <Fingerprint className="w-4 h-4 text-teal-600" />
            <span>Unlock with Biometrics</span>
          </button>
        </div>
      </div>
    </div>
  );
};
