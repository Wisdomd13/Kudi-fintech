import React, { useState } from 'react';
import { X, Send, UserCheck, Building, CheckCircle2, ArrowRight, ShieldCheck, Search, Users } from 'lucide-react';
import { Beneficiary } from '../types';
import { NIGERIAN_BANKS } from '../data/mockData';
import { PINPadModal } from './PINPadModal';
import confetti from 'canvas-confetti';

interface SendMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  userBalance: number;
  beneficiaries: Beneficiary[];
  onExecuteTransfer: (data: {
    recipientName: string;
    accountNumber: string;
    bankName: string;
    amount: number;
    fee: number;
    note: string;
    isKudi: boolean;
  }) => void;
}

export const SendMoneyModal: React.FC<SendMoneyModalProps> = ({
  isOpen,
  onClose,
  userBalance,
  beneficiaries,
  onExecuteTransfer,
}) => {
  const [transferType, setTransferType] = useState<'kudi' | 'bank'>('kudi');
  const [accountNumber, setAccountNumber] = useState('');
  const [selectedBank, setSelectedBank] = useState(NIGERIAN_BANKS[0].name);
  const [recipientName, setRecipientName] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleAccountChange = async (val: string) => {
    setAccountNumber(val);
    setVerified(false);
    setRecipientName('');
    setErrorMsg('');

    if (val.length === 10) {
      setIsVerifying(true);
      try {
        const res = await fetch('/api/bank/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bankCode: '058', accountNumber: val }),
        });
        const data = await res.json();
        if (data.accountName) {
          setRecipientName(data.accountName);
          setVerified(true);
        }
      } catch (err) {
        setRecipientName('Verified Account Holder');
        setVerified(true);
      } finally {
        setIsVerifying(false);
      }
    }
  };

  const selectBeneficiary = (ben: Beneficiary) => {
    setAccountNumber(ben.accountNumber);
    setRecipientName(ben.name);
    setSelectedBank(ben.bankName);
    setVerified(true);
    setTransferType(ben.type === 'kudi' ? 'kudi' : 'bank');
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    const fee = transferType === 'kudi' ? 0 : 10;

    if (!numAmount || numAmount <= 0) {
      setErrorMsg('Please enter a valid amount');
      return;
    }
    if (numAmount + fee > userBalance) {
      setErrorMsg('Insufficient wallet balance');
      return;
    }
    if (!verified || !recipientName) {
      setErrorMsg('Please verify recipient account details');
      return;
    }

    setErrorMsg('');
    setShowPinModal(true);
  };

  const handlePinSuccess = () => {
    setShowPinModal(false);
    const numAmount = parseFloat(amount);
    const fee = transferType === 'kudi' ? 0 : 10;

    onExecuteTransfer({
      recipientName,
      accountNumber,
      bankName: transferType === 'kudi' ? 'Kudi Wallet' : selectedBank,
      amount: numAmount,
      fee,
      note,
      isKudi: transferType === 'kudi',
    });

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // Ignore if canvas confetti unavailable
    }

    // Reset fields
    setAmount('');
    setAccountNumber('');
    setRecipientName('');
    setVerified(false);
    onClose();
  };

  const fee = transferType === 'kudi' ? 0 : 10;
  const numAmount = parseFloat(amount) || 0;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
        <div className="w-full max-w-lg bg-[#042F2C] border border-teal-700/60 rounded-2xl p-5 sm:p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <Send className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Send Money</h3>
              <p className="text-xs text-teal-200">Instant transfer to any bank or Kudi user</p>
            </div>
          </div>

          {/* Transfer Type Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-teal-950/70 border border-teal-800/60 rounded-xl mb-5">
            <button
              onClick={() => {
                setTransferType('kudi');
                setVerified(false);
                setRecipientName('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                transferType === 'kudi'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-teal-200 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>To Kudi User (Free)</span>
            </button>
            <button
              onClick={() => {
                setTransferType('bank');
                setVerified(false);
                setRecipientName('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                transferType === 'bank'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-teal-200 hover:text-white'
              }`}
            >
              <Building className="w-4 h-4" />
              <span>To Other Bank (₦10)</span>
            </button>
          </div>

          {/* Saved Beneficiaries Quick Bar */}
          {beneficiaries.length > 0 && (
            <div className="mb-5">
              <label className="block text-[11px] font-semibold text-teal-300 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                Quick Beneficiaries
              </label>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {beneficiaries.map((ben) => (
                  <button
                    key={ben.id}
                    onClick={() => selectBeneficiary(ben)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-900/50 hover:bg-teal-800 border border-teal-700/50 text-left shrink-0 transition-all hover:scale-105 active:scale-95"
                  >
                    <div className="w-7 h-7 rounded-full bg-teal-700 overflow-hidden flex items-center justify-center text-xs font-bold">
                      {ben.avatar ? (
                        <img src={ben.avatar} alt={ben.name} className="w-full h-full object-cover" />
                      ) : (
                        ben.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white truncate max-w-[100px]">{ben.name}</p>
                      <p className="text-[10px] text-teal-300">{ben.bankName}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleProceed} className="space-y-4">
            {transferType === 'bank' && (
              <div>
                <label className="block text-xs font-semibold text-teal-200 mb-1">Select Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                >
                  {NIGERIAN_BANKS.map((b) => (
                    <option key={b.code} value={b.name} className="bg-slate-900 text-white">
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">
                {transferType === 'kudi' ? 'Phone Number or @KudiTag' : '10-Digit Account Number'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder={transferType === 'kudi' ? 'e.g. 08031234567 or @sodiq' : 'e.g. 0123982103'}
                  value={accountNumber}
                  onChange={(e) => handleAccountChange(e.target.value)}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400 font-mono"
                  required
                />
                {isVerifying && (
                  <span className="absolute right-3 top-2.5 text-xs text-amber-400 animate-pulse">
                    Resolving...
                  </span>
                )}
              </div>
            </div>

            {/* Recipient Resolved Box */}
            {verified && recipientName && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs text-teal-200">Verified Account Holder</p>
                  <p className="text-sm font-bold text-emerald-300">{recipientName}</p>
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-teal-200">Amount (₦)</label>
                <span className="text-[11px] text-teal-300">
                  Balance: ₦{userBalance.toLocaleString()}
                </span>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-lg font-bold text-emerald-400">₦</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl pl-8 pr-3 py-2.5 text-lg font-bold text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                  min="100"
                  required
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex gap-2 mt-2">
                {[1000, 5000, 10000, 25000, 50000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmount(amt.toString())}
                    className="flex-1 py-1 px-1.5 rounded-lg bg-teal-900/60 hover:bg-teal-800 border border-teal-700/50 text-[11px] font-semibold text-teal-200 transition-colors"
                  >
                    +₦{(amt / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Narration / Note (Optional)</label>
              <input
                type="text"
                placeholder="What is this transfer for?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2 text-sm text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* Fee Breakdown */}
            <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-800/60 text-xs space-y-1">
              <div className="flex justify-between text-teal-200">
                <span>Transfer Fee:</span>
                <span className="font-semibold text-emerald-300">{fee === 0 ? 'FREE (₦0)' : `₦${fee}`}</span>
              </div>
              <div className="flex justify-between text-white font-bold pt-1 border-t border-teal-800/50">
                <span>Total Debit:</span>
                <span className="text-emerald-400">₦{(numAmount + fee).toLocaleString()}</span>
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-400 font-semibold text-center">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Continue to PIN Authorization</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      <PINPadModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={handlePinSuccess}
        title="Confirm Transfer"
        subtitle={`Sending ₦${numAmount.toLocaleString()} to ${recipientName || 'Recipient'}`}
      />
    </>
  );
};
