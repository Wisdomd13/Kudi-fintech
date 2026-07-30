import React, { useState } from 'react';
import { X, ArrowDownLeft, Building, ArrowRight, ShieldCheck } from 'lucide-react';
import { NIGERIAN_BANKS } from '../data/mockData';
import { PINPadModal } from './PINPadModal';
import confetti from 'canvas-confetti';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  userBalance: number;
  onExecuteWithdraw: (amount: number, bankName: string, accNum: string) => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  userBalance,
  onExecuteWithdraw,
}) => {
  const [selectedBank, setSelectedBank] = useState(NIGERIAN_BANKS[0].name);
  const [accountNumber, setAccountNumber] = useState('0123982103');
  const [accountName, setAccountName] = useState('Sodiq Ogunleye (Self)');
  const [amount, setAmount] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = parseFloat(amount);
    if (!numAmt || numAmt <= 0) {
      setErrorMsg('Please enter a valid amount');
      return;
    }
    if (numAmt > userBalance) {
      setErrorMsg('Insufficient available balance');
      return;
    }
    setErrorMsg('');
    setShowPinModal(true);
  };

  const handlePinSuccess = () => {
    setShowPinModal(false);
    const numAmt = parseFloat(amount);
    onExecuteWithdraw(numAmt, selectedBank, accountNumber);

    try { confetti({ particleCount: 50 }); } catch (e) {}

    setAmount('');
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
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <ArrowDownLeft className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Withdraw to Bank</h3>
              <p className="text-xs text-teal-200">Instant payout to your external account</p>
            </div>
          </div>

          <form onSubmit={handleProceed} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Destination Bank</label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
              >
                {NIGERIAN_BANKS.map((b) => (
                  <option key={b.code} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Account Number</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
                required
              />
              <p className="text-[11px] text-emerald-300 font-semibold mt-1">Verified: {accountName}</p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-teal-200">Amount (₦)</label>
                <span className="text-[11px] text-teal-300">Available: ₦{userBalance.toLocaleString()}</span>
              </div>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-lg font-bold text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                min="100"
                required
              />
            </div>

            {errorMsg && <p className="text-xs text-rose-400 font-semibold">{errorMsg}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Withdraw ₦{numAmt ? numAmt.toLocaleString() : '0'} Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      <PINPadModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={handlePinSuccess}
        title="Authorize Withdrawal"
        subtitle={`Withdrawing ₦${numAmt.toLocaleString()} to ${selectedBank}`}
      />
    </>
  );
};
