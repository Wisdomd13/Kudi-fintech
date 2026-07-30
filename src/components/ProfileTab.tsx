import React, { useState } from 'react';
import {
  User,
  ShieldCheck,
  Lock,
  Fingerprint,
  Gift,
  Copy,
  Check,
  Phone,
  Mail,
  HelpCircle,
  LogOut,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileTabProps {
  user: UserProfile;
  onOpenKYC: () => void;
  onToggleBiometric: () => void;
  onLogout: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  user,
  onOpenKYC,
  onToggleBiometric,
  onLogout,
}) => {
  const [copiedReferral, setCopiedReferral] = useState(false);

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(`https://kudi.app/join?ref=${user.referralCode}`);
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Profile Header Box */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#053E3B] to-[#042F2C] border border-teal-700/60 text-white shadow-xl flex items-center gap-4">
        <div className="w-16 h-16 rounded-full ring-4 ring-emerald-400/40 overflow-hidden bg-teal-900 shrink-0">
          <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-black text-white">{user.fullName}</h3>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-[10px] uppercase border border-emerald-500/30">
              {user.kycTier} Pro
            </span>
          </div>
          <p className="text-xs text-teal-200/90 font-mono mt-0.5">{user.phoneNumber} • {user.kudiTag}</p>
          <p className="text-xs text-teal-300 font-mono mt-0.5">Acc: {user.accountNumber} ({user.bankName})</p>
        </div>
      </div>

      {/* Refer & Earn Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-900/90 to-teal-950 border border-emerald-500/40 text-white shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white">Refer & Earn ₦1,000</h4>
            <p className="text-xs text-teal-200">Earn ₦1,000 for every friend who joins & transacts</p>
            <span className="text-[11px] font-bold text-emerald-300 mt-0.5 block">
              Earned: ₦{user.referralEarnings.toLocaleString()} ({user.referralsCount} friends invited)
            </span>
          </div>
        </div>

        <button
          onClick={handleCopyReferral}
          className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all shadow-sm flex items-center gap-1.5 shrink-0"
        >
          {copiedReferral ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copiedReferral ? 'Copied!' : 'Copy Link'}</span>
        </button>
      </div>

      {/* Security & KYC Settings */}
      <div className="p-4 rounded-2xl bg-[#053E3B]/80 border border-teal-800/50 space-y-3">
        <h4 className="font-bold text-sm text-white">Security & Verification</h4>

        <button
          onClick={onOpenKYC}
          className="w-full p-3 rounded-xl bg-teal-950/60 hover:bg-teal-900/80 border border-teal-800/40 flex items-center justify-between text-left transition-all"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="font-bold text-xs text-white block">KYC Verification & Limits</span>
              <span className="text-[11px] text-teal-300">Current Level: {user.kycTier} (₦5M Limit)</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-teal-400" />
        </button>

        <button
          onClick={onToggleBiometric}
          className="w-full p-3 rounded-xl bg-teal-950/60 hover:bg-teal-900/80 border border-teal-800/40 flex items-center justify-between text-left transition-all"
        >
          <div className="flex items-center gap-3">
            <Fingerprint className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="font-bold text-xs text-white block">Biometric Lock (Face ID / Touch ID)</span>
              <span className="text-[11px] text-teal-300">
                {user.biometricEnabled ? 'Enabled for fast payments' : 'Disabled'}
              </span>
            </div>
          </div>
          <span
            className={`w-9 h-5 rounded-full transition-colors relative flex items-center px-0.5 ${
              user.biometricEnabled ? 'bg-emerald-500' : 'bg-teal-900'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                user.biometricEnabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </span>
        </button>

        <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-800/40 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="font-bold text-white block">Transaction PIN</span>
              <span className="text-[11px] text-teal-300">4-Digit Authorization Code</span>
            </div>
          </div>
          <span className="text-emerald-300 font-bold">••••</span>
        </div>
      </div>

      {/* Support & Logout */}
      <div className="p-4 rounded-2xl bg-[#053E3B]/80 border border-teal-800/50 space-y-3">
        <h4 className="font-bold text-sm text-white">Help & Legal</h4>

        <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-800/40 flex items-center justify-between text-xs text-teal-200">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-emerald-400" />
            <span>24/7 Priority Support Chat</span>
          </div>
          <span className="text-emerald-400 font-semibold">Online</span>
        </div>

        <button
          onClick={onLogout}
          className="w-full p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Lock / Sign Out of Account</span>
        </button>
      </div>
    </div>
  );
};
