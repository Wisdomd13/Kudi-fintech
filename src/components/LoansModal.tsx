import React, { useState } from 'react';
import { X, Banknote, ShieldCheck, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';
import { ActiveLoan } from '../types';
import confetti from 'canvas-confetti';

interface LoansModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeLoan?: ActiveLoan | null;
  onDisburseLoan: (amount: number, tenureDays: number) => void;
  onRepayLoan: (loanId: string, amount: number) => void;
  kycTier: string;
}

export const LoansModal: React.FC<LoansModalProps> = ({
  isOpen,
  onClose,
  activeLoan,
  onDisburseLoan,
  onRepayLoan,
  kycTier,
}) => {
  const [loanAmount, setLoanAmount] = useState('50000');
  const [tenureDays, setTenureDays] = useState(30);

  if (!isOpen) return null;

  const maxCreditLimit = kycTier === 'Tier 3' ? 250000 : kycTier === 'Tier 2' ? 100000 : 25000;
  const numAmount = parseFloat(loanAmount) || 0;
  const interestRate = 0.05; // 5% flat rate for 30 days
  const interestAmount = Math.round(numAmount * interestRate);
  const totalRepayable = numAmount + interestAmount;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (numAmount <= 0 || numAmount > maxCreditLimit) return;

    onDisburseLoan(numAmount, tenureDays);
    try { confetti({ particleCount: 70 }); } catch (e) {}
    onClose();
  };

  const handleRepay = () => {
    if (!activeLoan) return;
    onRepayLoan(activeLoan.id, activeLoan.totalRepayable);
    try { confetti({ particleCount: 50 }); } catch (e) {}
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#042F2C] border border-teal-700/60 rounded-2xl p-5 sm:p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            <Banknote className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Kudi Instant Loans</h3>
            <p className="text-xs text-teal-200">Zero paperwork, instant credit to your wallet</p>
          </div>
        </div>

        {/* ACTIVE LOAN DISPLAY IF PRESENT */}
        {activeLoan ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950 to-teal-950 border border-indigo-500/40">
              <span className="text-[11px] uppercase font-bold text-indigo-300 tracking-wider block mb-1">
                Active Loan Outstanding
              </span>
              <p className="text-3xl font-extrabold text-white">₦{activeLoan.totalRepayable.toLocaleString()}</p>
              <p className="text-xs text-teal-200 mt-1">Due Date: {activeLoan.dueDate}</p>
            </div>

            <button
              onClick={handleRepay}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition-all shadow-lg"
            >
              Repay Loan (₦{activeLoan.totalRepayable.toLocaleString()})
            </button>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-4">
            {/* Limit Banner */}
            <div className="p-3.5 rounded-xl bg-teal-950 border border-teal-800 text-xs flex items-center justify-between">
              <div>
                <span className="text-teal-300 font-medium">Pre-Approved Credit Limit</span>
                <p className="text-lg font-extrabold text-emerald-400">₦{maxCreditLimit.toLocaleString()}</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                {kycTier} Approved
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">How much do you need? (₦)</label>
              <input
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-xl font-extrabold text-white focus:outline-none focus:border-emerald-400"
                min="1000"
                max={maxCreditLimit}
                required
              />
              <div className="flex gap-2 mt-2">
                {[10000, 25000, 50000, 100000, maxCreditLimit].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setLoanAmount(amt.toString())}
                    className="flex-1 py-1 rounded-lg bg-teal-900/60 hover:bg-teal-800 border border-teal-700/50 text-[10px] font-bold text-teal-200"
                  >
                    ₦{(amt / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Repayment Tenure</label>
              <div className="grid grid-cols-3 gap-2">
                {[14, 30, 60].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setTenureDays(days)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      tenureDays === days
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-teal-950 text-teal-300 border-teal-800'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            {/* Repayment Breakdown */}
            <div className="p-3.5 rounded-xl bg-teal-950/80 border border-teal-800 text-xs space-y-1.5">
              <div className="flex justify-between text-teal-200">
                <span>Principal Disbursement:</span>
                <span className="font-semibold text-white">₦{numAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-teal-200">
                <span>Interest Rate (5% flat):</span>
                <span className="font-semibold text-emerald-300">+₦{interestAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-white font-extrabold pt-1.5 border-t border-teal-800">
                <span>Total Repayable:</span>
                <span className="text-emerald-400 text-sm">₦{totalRepayable.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Get ₦{numAmount.toLocaleString()} Disbursed Instantly</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
