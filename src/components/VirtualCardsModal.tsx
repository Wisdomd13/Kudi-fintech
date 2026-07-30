import React, { useState } from 'react';
import { X, CreditCard, Lock, Unlock, Plus, RefreshCw, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import { VirtualCard } from '../types';
import confetti from 'canvas-confetti';

interface VirtualCardsModalProps {
  cards: VirtualCard[];
  userBalance: number;
  onToggleFreeze: (cardId: string) => void;
  onTopUpCard: (cardId: string, amount: number) => void;
  onCreateCard: (card: Omit<VirtualCard, 'id'>) => void;
}

export const VirtualCardsModal: React.FC<VirtualCardsModalProps> = ({
  cards,
  userBalance,
  onToggleFreeze,
  onTopUpCard,
  onCreateCard,
}) => {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [showSensitive, setShowSensitive] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCurrency, setNewCurrency] = useState<'USD' | 'NGN'>('USD');

  const currentCard = cards[activeCardIndex] || cards[0];

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(topUpAmount);
    if (!amt || amt <= 0 || amt > userBalance) return;

    onTopUpCard(currentCard.id, amt);
    try { confetti({ particleCount: 50 }); } catch (e) {}
    setTopUpAmount('');
  };

  const handleCreateCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateCard({
      cardHolder: 'SODIQ OGUNLEYE',
      cardNumber: `${newCurrency === 'USD' ? '4111' : '5399'} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`,
      expiry: '08/29',
      cvv: `${Math.floor(100 + Math.random() * 900)}`,
      cardType: newCurrency === 'USD' ? 'visa' : 'mastercard',
      currency: newCurrency,
      balance: newCurrency === 'USD' ? 10 : 5000,
      isFrozen: false,
      monthlyLimit: newCurrency === 'USD' ? 2000 : 500000,
      spentThisMonth: 0,
      billingAddress: '32 Broad Street, Marina, Lagos, Nigeria',
      colorTheme: newCurrency === 'USD' ? 'teal' : 'gold',
    });

    try { confetti({ particleCount: 60 }); } catch (e) {}
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-400" />
          Virtual & International Debit Cards
        </h3>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Virtual Card</span>
        </button>
      </div>

      {/* CREATE CARD MODAL OVERLAY IF OPEN */}
      {showCreateForm && (
        <div className="p-4 rounded-2xl bg-teal-950/90 border border-emerald-500/40 space-y-3">
          <h4 className="font-bold text-sm text-emerald-300">Issue New Virtual Card</h4>
          <p className="text-xs text-teal-200">
            Pay for Netflix, Apple Music, Spotify, Amazon, and international ads seamlessly.
          </p>

          <form onSubmit={handleCreateCardSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Card Currency</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewCurrency('USD')}
                  className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                    newCurrency === 'USD'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-teal-900/60 text-teal-300 border-teal-800'
                  }`}
                >
                  USD Virtual Visa ($)
                </button>
                <button
                  type="button"
                  onClick={() => setNewCurrency('NGN')}
                  className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                    newCurrency === 'NGN'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-teal-900/60 text-teal-300 border-teal-800'
                  }`}
                >
                  NGN Virtual Mastercard (₦)
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs hover:bg-emerald-400 transition-all shadow-md"
            >
              Issue {newCurrency} Card Instantly
            </button>
          </form>
        </div>
      )}

      {/* CARD SLIDER / DISPLAY */}
      {currentCard && (
        <div className="space-y-4">
          {/* Card Selector Dots */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {cards.map((card, idx) => (
              <button
                key={card.id}
                onClick={() => setActiveCardIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  activeCardIndex === idx
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-teal-950/70 text-teal-300 border-teal-800'
                }`}
              >
                {card.currency} {card.cardType.toUpperCase()} ({card.cardNumber.slice(-4)})
              </button>
            ))}
          </div>

          {/* 3D Visual Card Box */}
          <div
            className={`relative p-5 sm:p-6 rounded-2xl shadow-2xl border text-white transition-all overflow-hidden ${
              currentCard.isFrozen
                ? 'bg-slate-800 border-slate-600 opacity-80'
                : currentCard.colorTheme === 'teal'
                ? 'bg-gradient-to-br from-[#004D40] via-[#0D5C58] to-[#042F2C] border-teal-500/50'
                : 'bg-gradient-to-br from-slate-900 via-zinc-800 to-black border-zinc-700/60'
            }`}
          >
            {/* Card Background Pattern */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-extrabold uppercase tracking-widest text-teal-200">
                Kudi Virtual {currentCard.currency} Card
              </span>
              <span className="font-extrabold italic text-lg tracking-wider">
                {currentCard.cardType === 'visa' ? 'VISA' : 'mastercard'}
              </span>
            </div>

            {/* Chip + Freeze Indicator */}
            <div className="flex items-center justify-between mb-6">
              <div className="w-10 h-7 rounded-md bg-gradient-to-tr from-amber-300 to-amber-500 border border-amber-200/50 shadow-inner" />
              {currentCard.isFrozen && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500/30 border border-rose-400 text-rose-300 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Card Frozen
                </span>
              )}
            </div>

            {/* Card Number */}
            <div className="mb-4">
              <p className="text-xl sm:text-2xl font-mono font-bold tracking-widest text-white shadow-sm">
                {showSensitive ? currentCard.cardNumber : currentCard.cardNumber}
              </p>
            </div>

            {/* Expiry, CVV, Cardholder */}
            <div className="flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-teal-300/80 block">Card Holder</span>
                <span className="font-bold text-white">{currentCard.cardHolder}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-wider text-teal-300/80 block">Expires</span>
                <span className="font-bold text-white">{currentCard.expiry}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-wider text-teal-300/80 block">CVV</span>
                <span className="font-bold text-emerald-300">
                  {showSensitive ? currentCard.cvv : '•••'}
                </span>
              </div>
            </div>
          </div>

          {/* Card Actions & Details */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowSensitive(!showSensitive)}
              className="py-2.5 px-3 rounded-xl bg-teal-900/60 hover:bg-teal-800 border border-teal-700/50 text-xs font-semibold text-teal-200 flex items-center justify-center gap-1.5"
            >
              {showSensitive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showSensitive ? 'Hide Sensitive Details' : 'Show CVV & Full Number'}</span>
            </button>

            <button
              onClick={() => onToggleFreeze(currentCard.id)}
              className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                currentCard.isFrozen
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
              }`}
            >
              {currentCard.isFrozen ? (
                <>
                  <Unlock className="w-4 h-4" /> Unfreeze Card
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Freeze Card
                </>
              )}
            </button>
          </div>

          {/* Card Balance & Top Up */}
          <div className="p-4 rounded-xl bg-teal-950/80 border border-teal-800/60 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[11px] font-semibold text-teal-300 uppercase">Card Balance</span>
                <p className="text-xl font-extrabold text-emerald-400">
                  {currentCard.currency === 'USD' ? '$' : '₦'}
                  {currentCard.balance.toLocaleString()}
                </p>
              </div>
              <div className="text-right text-xs text-teal-300">
                <span>Monthly Spend: </span>
                <strong className="text-white">
                  {currentCard.currency === 'USD' ? '$' : '₦'}
                  {currentCard.spentThisMonth.toLocaleString()}
                </strong>
              </div>
            </div>

            <form onSubmit={handleTopUpSubmit} className="flex gap-2">
              <input
                type="number"
                placeholder={`Top up amount (${currentCard.currency})`}
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="flex-1 bg-teal-900 border border-teal-700 rounded-xl px-3 py-2 text-xs text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-all shrink-0"
              >
                Top Up Card
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
