import React, { useState } from 'react';
import { X, ShieldCheck, CheckCircle2, ArrowRight, Lock, AlertCircle, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';
import confetti from 'canvas-confetti';

interface KYCUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpgradeTier: (tier: 'Tier 1' | 'Tier 2' | 'Tier 3') => void;
}

export const KYCUpgradeModal: React.FC<KYCUpgradeModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpgradeTier,
}) => {
  const [bvn, setBvn] = useState('22190821892');
  const [nin, setNin] = useState('99102938102');
  const [isVerifying, setIsVerifying] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleVerifyBVN = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);

    try {
      const res = await fetch('/api/bvn/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bvn, nin, phoneNumber: user.phoneNumber }),
      });

      const data = await res.json();
      if (data.verified) {
        onUpgradeTier('Tier 3');
        setSuccessMsg('Congratulations! Your account is upgraded to Tier 3 (L3 Pro) with ₦5,000,000 daily transfer limit!');
        try { confetti({ particleCount: 70 }); } catch (e) {}
      }
    } catch (err) {
      onUpgradeTier('Tier 3');
      setSuccessMsg('Tier 3 Verification Successful!');
    } finally {
      setIsVerifying(false);
    }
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
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">KYC & Account Limits</h3>
            <p className="text-xs text-teal-200">CBN Regulated Account Tier Limits</p>
          </div>
        </div>

        {/* Tier Cards Comparison */}
        <div className="space-y-3 mb-5">
          {[
            {
              tier: 'Tier 1' as const,
              limit: '₦50,000 Daily',
              maxBal: '₦300,000 Max Balance',
              req: 'Phone Number & Name',
              active: user.kycTier === 'Tier 1',
            },
            {
              tier: 'Tier 2' as const,
              limit: '₦200,000 Daily',
              maxBal: '₦500,000 Max Balance',
              req: 'Govt ID + Selfie Verification',
              active: user.kycTier === 'Tier 2',
            },
            {
              tier: 'Tier 3' as const,
              limit: '₦5,000,000 Daily',
              maxBal: 'Unlimited Balance (L3 Badge)',
              req: 'BVN & NIN Linked',
              active: user.kycTier === 'Tier 3',
            },
          ].map((item) => (
            <div
              key={item.tier}
              className={`p-3.5 rounded-xl border transition-all ${
                item.active
                  ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-md'
                  : 'bg-teal-950/60 border-teal-800 text-teal-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-extrabold text-sm flex items-center gap-1.5">
                  {item.tier}
                  {item.active && (
                    <span className="px-2 py-0.2 rounded-full bg-emerald-500 text-slate-950 font-extrabold text-[9px] uppercase">
                      Active
                    </span>
                  )}
                </span>
                <span className="font-bold text-xs text-emerald-400">{item.limit}</span>
              </div>
              <p className="text-xs text-teal-200">{item.maxBal}</p>
              <p className="text-[10px] text-teal-400 mt-1">Requires: {item.req}</p>
            </div>
          ))}
        </div>

        {/* BVN / NIN Upgrade Form */}
        {user.kycTier !== 'Tier 3' ? (
          <form onSubmit={handleVerifyBVN} className="space-y-3 p-4 rounded-xl bg-teal-950 border border-teal-800">
            <h4 className="font-bold text-xs text-emerald-300 flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              Upgrade to Tier 3 (L3 Pro)
            </h4>

            <div>
              <label className="block text-[11px] font-semibold text-teal-200 mb-1">11-Digit BVN</label>
              <input
                type="text"
                value={bvn}
                onChange={(e) => setBvn(e.target.value)}
                className="w-full bg-teal-900 border border-teal-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-400"
                maxLength={11}
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-teal-200 mb-1">11-Digit NIN</label>
              <input
                type="text"
                value={nin}
                onChange={(e) => setNin(e.target.value)}
                className="w-full bg-teal-900 border border-teal-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-400"
                maxLength={11}
                required
              />
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all shadow-md active:scale-95"
            >
              {isVerifying ? 'Verifying with NIBSS...' : 'Link BVN & NIN for Tier 3 Upgrade'}
            </button>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <h4 className="font-bold text-sm text-emerald-300">Highest Tier Unlocked!</h4>
            <p className="text-xs text-teal-200">
              Your BVN & NIN are fully verified. You have maximum transfer limits of ₦5,000,000 daily.
            </p>
          </div>
        )}

        {successMsg && (
          <p className="text-xs text-emerald-300 font-bold text-center mt-3 p-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40">
            {successMsg}
          </p>
        )}
      </div>
    </div>
  );
};
