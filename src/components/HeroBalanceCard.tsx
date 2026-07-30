import React, { useState } from 'react';
import { Eye, EyeOff, Plus, Send, ArrowDownLeft, Copy, Check, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface HeroBalanceCardProps {
  balance: number;
  user: UserProfile;
  onSend: () => void;
  onAddMoney: () => void;
  onWithdraw: () => void;
  onOpenQR: () => void;
  onOpenKYC: () => void;
}

export const HeroBalanceCard: React.FC<HeroBalanceCardProps> = ({
  balance,
  user,
  onSend,
  onAddMoney,
  onWithdraw,
  onOpenQR,
  onOpenKYC,
}) => {
  const [showBalance, setShowBalance] = useState(true);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(user.accountNumber);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 2000);
  };

  const formattedParts = balance.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).split('.');

  const wholePart = formattedParts[0];
  const decimalPart = formattedParts[1] || '00';

  return (
    <div className="bg-teal-800 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border border-teal-700/50">
      {/* Decorative Blur Orbs */}
      <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-teal-700 rounded-full blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute -left-10 -top-10 w-40 h-40 bg-teal-400 rounded-full blur-2xl opacity-10 pointer-events-none" />

      {/* Top Header Row of Balance Card */}
      <div className="relative z-10 flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <p className="text-teal-200 text-xs font-semibold uppercase tracking-wider">Main Wallet Balance</p>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="p-1 rounded-md text-teal-300 hover:text-white transition-colors"
            title={showBalance ? "Hide Balance" : "Show Balance"}
          >
            {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Account Number & Copy */}
        <button
          onClick={handleCopyAccount}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-900/80 hover:bg-teal-900 border border-teal-600/50 text-xs font-mono text-teal-200 transition-all active:scale-95 shadow-xs"
          title="Copy Account Number"
        >
          <span>Acc: {user.accountNumber}</span>
          {copiedAcc ? (
            <Check className="w-3.5 h-3.5 text-emerald-300" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-teal-300" />
          )}
        </button>
      </div>

      {/* Balance Figure */}
      <div className="relative z-10 mb-6">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl sm:text-5xl font-bold tracking-tight">
            {showBalance ? `₦${wholePart}` : '••••••••'}
          </span>
          {showBalance && <span className="text-xl sm:text-2xl text-teal-300 font-bold">.{decimalPart}</span>}
        </div>

        {/* Bank Name Subtitle */}
        <p className="text-xs text-teal-200/90 mt-1.5 flex items-center gap-1.5 font-medium">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
          {user.bankName} • Account Verified
        </p>
      </div>

      {/* Action Buttons Row */}
      <div className="relative z-10 flex flex-wrap gap-3">
        <button
          onClick={onAddMoney}
          className="bg-white text-teal-900 hover:bg-teal-50 px-5 py-3 rounded-xl flex items-center gap-2 font-bold text-sm shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Money</span>
        </button>

        <button
          onClick={onSend}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md px-5 py-3 rounded-xl flex items-center gap-2 border border-white/20 font-bold text-sm text-white transition-all shadow-sm active:scale-95"
        >
          <Send className="w-4 h-4 text-emerald-300" />
          <span>Send Money</span>
        </button>

        <button
          onClick={onWithdraw}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md px-5 py-3 rounded-xl flex items-center gap-2 border border-white/20 font-bold text-sm text-white transition-all shadow-sm active:scale-95"
        >
          <ArrowDownLeft className="w-4 h-4 text-teal-200" />
          <span>Withdraw</span>
        </button>

        <button
          onClick={onOpenQR}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-3 rounded-xl flex items-center gap-1.5 border border-white/20 font-bold text-sm text-white transition-all shadow-sm active:scale-95"
        >
          <QrCode className="w-4 h-4 text-emerald-300" />
          <span>Scan</span>
        </button>
      </div>
    </div>
  );
};
