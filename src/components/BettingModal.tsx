import React, { useState } from 'react';
import { X, Dices, CheckCircle2, ArrowRight } from 'lucide-react';
import { BETTING_PLATFORMS } from '../data/mockData';
import { PINPadModal } from './PINPadModal';
import confetti from 'canvas-confetti';

interface BettingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userBalance: number;
  onExecuteBetting: (platform: string, userId: string, amount: number) => void;
}

export const BettingModal: React.FC<BettingModalProps> = ({
  isOpen,
  onClose,
  userBalance,
  onExecuteBetting,
}) => {
  const [platform, setPlatform] = useState(BETTING_PLATFORMS[0].name);
  const [userId, setUserId] = useState('8820192');
  const [amount, setAmount] = useState('2000');
  const [showPinModal, setShowPinModal] = useState(false);

  if (!isOpen) return null;

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = parseFloat(amount);
    if (!numAmt || numAmt <= 0 || numAmt > userBalance) return;
    setShowPinModal(true);
  };

  const handlePinSuccess = () => {
    setShowPinModal(false);
    const numAmt = parseFloat(amount);
    onExecuteBetting(platform, userId, numAmt);

    try { confetti({ particleCount: 50 }); } catch (e) {}

    onClose();
  };

  const numAmt = parseFloat(amount) || 0;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
        <div className="w-full max-w-md bg-[#042F2C] border border-teal-700/60 rounded-2xl p-5 sm:p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/30">
              <Dices className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Fund Betting Wallet</h3>
              <p className="text-xs text-teal-200">Instant credit to SportyBet, Bet9ja, 1xBet & more</p>
            </div>
          </div>

          <form onSubmit={handleProceed} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Select Betting Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
              >
                {BETTING_PLATFORMS.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">User ID / Account Number</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
                required
              />
              <p className="text-[11px] text-emerald-300 font-semibold mt-1">
                Verified Account: Sodiq O. ({platform})
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Amount (₦)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-lg font-bold text-white focus:outline-none focus:border-emerald-400"
                min="100"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Fund ₦{numAmt.toLocaleString()} Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      <PINPadModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={handlePinSuccess}
        title="Authorize Betting Deposit"
        subtitle={`Funding ₦${numAmt.toLocaleString()} to ${platform} (User: ${userId})`}
      />
    </>
  );
};
