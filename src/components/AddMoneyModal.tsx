import React, { useState } from 'react';
import { X, Building2, CreditCard, PhoneCall, Copy, Check, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';
import confetti from 'canvas-confetti';

interface AddMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onAddMoneySuccess: (amount: number, method: string) => void;
}

export const AddMoneyModal: React.FC<AddMoneyModalProps> = ({
  isOpen,
  onClose,
  user,
  onAddMoneySuccess,
}) => {
  const [method, setMethod] = useState<'transfer' | 'card' | 'ussd'>('transfer');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [cardAmount, setCardAmount] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedUSSD, setSelectedUSSD] = useState('GTBank (*737#)');
  const [ussdAmount, setUssdAmount] = useState('5000');
  const [simulating, setSimulating] = useState(false);

  if (!isOpen) return null;

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(user.accountNumber);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(cardAmount);
    if (!amt || amt <= 0) return;

    setSimulating(true);
    setTimeout(() => {
      setSimulating(false);
      onAddMoneySuccess(amt, 'Debit Card');

      try {
        confetti({ particleCount: 60, spread: 50 });
      } catch (e) {}

      onClose();
    }, 1500);
  };

  const ussdCodes: Record<string, string> = {
    'GTBank (*737#)': `*737*50*${ussdAmount || '5000'}*${user.accountNumber}#`,
    'Zenith Bank (*966#)': `*966*${ussdAmount || '5000'}*${user.accountNumber}#`,
    'First Bank (*894#)': `*894*${ussdAmount || '5000'}*${user.accountNumber}#`,
    'UBA (*919#)': `*919*3*${user.accountNumber}*${ussdAmount || '5000'}#`,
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
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Add Money to Wallet</h3>
            <p className="text-xs text-teal-200">Zero charges, instant credit</p>
          </div>
        </div>

        {/* Method Switcher */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-teal-950/70 border border-teal-800/60 rounded-xl mb-5">
          <button
            onClick={() => setMethod('transfer')}
            className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              method === 'transfer' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
            }`}
          >
            Bank Transfer
          </button>
          <button
            onClick={() => setMethod('card')}
            className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              method === 'card' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
            }`}
          >
            Debit Card
          </button>
          <button
            onClick={() => setMethod('ussd')}
            className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              method === 'ussd' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
            }`}
          >
            USSD Code
          </button>
        </div>

        {/* Method 1: Bank Transfer (Unique Virtual Account) */}
        {method === 'transfer' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-teal-950 to-teal-900 border border-teal-700/60 text-center relative overflow-hidden">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400 block mb-1">
                Your Dedicated Kudi Account
              </span>
              <p className="text-2xl font-extrabold font-mono text-white tracking-wider my-2">
                {user.accountNumber}
              </p>
              <p className="text-xs text-teal-200 font-medium mb-3">{user.bankName}</p>

              <button
                onClick={handleCopyAccount}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-all shadow-md active:scale-95"
              >
                {copiedAccount ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedAccount ? 'Copied to Clipboard!' : 'Copy Account Number'}</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-teal-950/60 border border-teal-800/60 text-xs space-y-2 text-teal-200">
              <p className="flex items-center gap-2 text-white font-semibold">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                How to add money via Bank Transfer:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-teal-300/90 pl-1">
                <li>Open your mobile banking app (GTB, Zenith, Kuda, FirstBank, etc.)</li>
                <li>Select "Transfer to other banks"</li>
                <li>Choose bank: <strong>Wema / Kudi MFB</strong></li>
                <li>Enter Account Number: <strong>{user.accountNumber}</strong></li>
                <li>Your wallet updates automatically in under 5 seconds!</li>
              </ol>
            </div>

            {/* Simulated Test Credit Button */}
            <button
              onClick={() => {
                onAddMoneySuccess(10000, 'Bank Transfer Simulation');
                try { confetti({ particleCount: 50 }); } catch (e) {}
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-teal-900/80 hover:bg-teal-800 text-emerald-300 font-semibold text-xs border border-teal-700/60 transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Simulate ₦10,000 Incoming Bank Transfer Credit</span>
            </button>
          </div>
        )}

        {/* Method 2: Card Funding */}
        {method === 'card' && (
          <form onSubmit={handleCardSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Amount to Add (₦)</label>
              <input
                type="number"
                placeholder="e.g. 5000"
                value={cardAmount}
                onChange={(e) => setCardAmount(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-lg font-bold text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                min="100"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Card Number</label>
              <input
                type="text"
                placeholder="5399 0000 0000 0000"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                maxLength={19}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-teal-200 mb-1">Expiry Date</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                  maxLength={5}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-teal-200 mb-1">CVV</label>
                <input
                  type="password"
                  placeholder="123"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                  maxLength={3}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={simulating}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              {simulating ? (
                <span className="animate-pulse">Processing Card Payment...</span>
              ) : (
                <>
                  <span>Fund ₦{cardAmount || '0'} Now</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Method 3: USSD Code Generator */}
        {method === 'ussd' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Select Bank for USSD</label>
              <select
                value={selectedUSSD}
                onChange={(e) => setSelectedUSSD(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
              >
                {Object.keys(ussdCodes).map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Amount (₦)</label>
              <input
                type="number"
                value={ussdAmount}
                onChange={(e) => setUssdAmount(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-base font-bold text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="p-4 rounded-xl bg-teal-950 border border-teal-800 text-center">
              <span className="text-[10px] text-teal-300 font-semibold uppercase tracking-wider block mb-1">
                Generated USSD Shortcode
              </span>
              <p className="text-xl font-bold font-mono text-emerald-400 select-all my-2">
                {ussdCodes[selectedUSSD]}
              </p>
              <p className="text-[11px] text-teal-300">
                Dial this code on your phone number linked to your bank account to authorize instant top-up.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
