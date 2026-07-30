import React, { useState } from 'react';
import { X, PiggyBank, Plus, ArrowUpRight, TrendingUp, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { SavingsVault } from '../types';
import confetti from 'canvas-confetti';

interface SavingsVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  vaults: SavingsVault[];
  userBalance: number;
  onCreateVault: (vault: Omit<SavingsVault, 'id'>) => void;
  onDepositVault: (vaultId: string, amount: number) => void;
}

export const SavingsVaultModal: React.FC<SavingsVaultModalProps> = ({
  isOpen,
  onClose,
  vaults,
  userBalance,
  onCreateVault,
  onDepositVault,
}) => {
  const [view, setView] = useState<'list' | 'create' | 'deposit'>('list');
  const [selectedVaultId, setSelectedVaultId] = useState<string>(vaults[0]?.id || '');
  
  // Create state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Flex' | 'Target' | 'Fixed Lock'>('Target');
  const [targetAmount, setTargetAmount] = useState('500000');
  const [initialDeposit, setInitialDeposit] = useState('20000');
  const [lockDays, setLockDays] = useState('90');

  // Deposit state
  const [depositAmount, setDepositAmount] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const initAmt = parseFloat(initialDeposit) || 0;
    const tgtAmt = parseFloat(targetAmount) || 500000;

    if (initAmt > userBalance) {
      alert('Initial deposit exceeds wallet balance');
      return;
    }

    const rate = category === 'Flex' ? 15.0 : category === 'Target' ? 16.5 : 18.0;

    onCreateVault({
      title: title || 'My Wealth Target',
      category,
      currentAmount: initAmt,
      targetAmount: tgtAmt,
      interestRatePA: rate,
      earnedInterest: Math.round(initAmt * (rate / 100) * (30 / 365)),
      lockPeriodDays: parseInt(lockDays, 10) || 30,
      autoSaveEnabled: true,
      autoSaveAmount: 1000,
      startDate: new Date().toISOString().split('T')[0],
      maturityDate: category === 'Flex' ? 'Flexible' : '3 Months Lock',
      color: 'from-emerald-600 to-teal-800',
    });

    try { confetti({ particleCount: 60 }); } catch (e) {}

    setView('list');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (!amt || amt <= 0 || amt > userBalance) return;

    onDepositVault(selectedVaultId, amt);
    try { confetti({ particleCount: 50 }); } catch (e) {}
    setDepositAmount('');
    setView('list');
  };

  const totalSavings = vaults.reduce((acc, v) => acc + v.currentAmount, 0);
  const totalInterest = vaults.reduce((acc, v) => acc + v.earnedInterest, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-[#042F2C] border border-teal-700/60 rounded-2xl p-5 sm:p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <PiggyBank className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Kudi SafeBox & Vaults</h3>
            <p className="text-xs text-teal-200">Earn up to 18% per annum daily compound interest</p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-teal-950/70 border border-teal-800/60 rounded-xl mb-5 text-xs font-bold">
          <button
            onClick={() => setView('list')}
            className={`py-2 rounded-lg transition-all ${
              view === 'list' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
            }`}
          >
            My Savings ({vaults.length})
          </button>
          <button
            onClick={() => setView('create')}
            className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1 ${
              view === 'create' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Target</span>
          </button>
        </div>

        {/* LIST VIEW */}
        {view === 'list' && (
          <div className="space-y-4">
            {/* Summary Header */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-900/80 to-teal-950 border border-emerald-500/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-teal-300 uppercase tracking-wider block">
                  Total Saved Wealth
                </span>
                <span className="text-2xl font-extrabold text-emerald-400">
                  ₦{totalSavings.toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-semibold text-teal-300 uppercase tracking-wider block flex items-center gap-1 justify-end">
                  <TrendingUp className="w-3 h-3 text-emerald-400" /> Earned Interest
                </span>
                <span className="text-sm font-bold text-emerald-300">+₦{totalInterest.toLocaleString()}</span>
              </div>
            </div>

            {/* Vault Cards */}
            <div className="space-y-3">
              {vaults.map((vault) => {
                const percent = Math.min(100, Math.round((vault.currentAmount / vault.targetAmount) * 100));

                return (
                  <div
                    key={vault.id}
                    className="p-4 rounded-xl bg-teal-950/80 border border-teal-700/60 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px] border border-emerald-500/30">
                          {vault.category} ({vault.interestRatePA}% p.a.)
                        </span>
                        <h4 className="font-bold text-sm text-white">{vault.title}</h4>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedVaultId(vault.id);
                          setView('deposit');
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-all shadow-sm"
                      >
                        + Deposit
                      </button>
                    </div>

                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-xl font-extrabold text-white">
                        ₦{vault.currentAmount.toLocaleString()}
                      </span>
                      <span className="text-xs text-teal-300">
                        Target: ₦{vault.targetAmount.toLocaleString()}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-teal-900 overflow-hidden mb-2">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-teal-300/90">
                      <span>Accrued Interest: +₦{vault.earnedInterest.toLocaleString()}</span>
                      <span>Maturity: {vault.maturityDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CREATE VAULT VIEW */}
        {view === 'create' && (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Target Name</label>
              <input
                type="text"
                placeholder="e.g., Rent 2027, New Laptop, Business Emergency Fund"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Savings Type & Interest</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { cat: 'Flex' as const, rate: '15%', lock: '0 Days' },
                  { cat: 'Target' as const, rate: '16.5%', lock: '90 Days' },
                  { cat: 'Fixed Lock' as const, rate: '18%', lock: '180 Days' },
                ].map((item) => (
                  <button
                    key={item.cat}
                    type="button"
                    onClick={() => setCategory(item.cat)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      category === item.cat
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                        : 'bg-teal-950 border-teal-800 text-teal-300'
                    }`}
                  >
                    <span className="block text-xs font-bold">{item.cat}</span>
                    <span className="block text-sm font-extrabold text-emerald-400">{item.rate} p.a.</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-teal-200 mb-1">Target Amount (₦)</label>
                <input
                  type="number"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-emerald-400"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-teal-200 mb-1">Initial Deposit (₦)</label>
                <input
                  type="number"
                  value={initialDeposit}
                  onChange={(e) => setInitialDeposit(e.target.value)}
                  className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-emerald-400"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95"
            >
              Start Saving & Earn {category === 'Flex' ? '15%' : category === 'Target' ? '16.5%' : '18%'} Interest
            </button>
          </form>
        )}

        {/* DEPOSIT VIEW */}
        {view === 'deposit' && (
          <form onSubmit={handleDepositSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-teal-200 mb-1">Deposit Amount (₦)</label>
              <input
                type="number"
                placeholder="e.g. 10000"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-lg font-bold text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
                required
              />
              <p className="text-[11px] text-teal-300 mt-1">
                Available Wallet Balance: ₦{userBalance.toLocaleString()}
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95"
            >
              Confirm Deposit into SafeBox
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
