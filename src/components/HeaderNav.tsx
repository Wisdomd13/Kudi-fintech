import React from 'react';
import { ShieldCheck, Bell, Smartphone, Monitor, Lock, Sparkles, User, ShieldAlert } from 'lucide-react';
import { UserProfile, NotificationItem } from '../types';

interface HeaderNavProps {
  user: UserProfile;
  notifications: NotificationItem[];
  isMobileFrame: boolean;
  setIsMobileFrame: (val: boolean) => void;
  onOpenNotifications: () => void;
  onOpenAdmin: () => void;
  onOpenKYC: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
  isAuthenticated: boolean;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  user,
  notifications,
  isMobileFrame,
  setIsMobileFrame,
  onOpenNotifications,
  onOpenAdmin,
  onOpenKYC,
  onOpenProfile,
  onOpenAuth,
  isAuthenticated,
}) => {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-800 px-4 sm:px-8 py-3 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Kudi Logo & User Greeting */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-black text-xl">K</span>
            </div>
            <span className="text-2xl font-bold text-teal-900 tracking-tight hidden xs:inline">Kudi</span>
          </div>

          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenProfile}
              className="flex items-center gap-2.5 hover:opacity-90 transition-opacity text-left"
              title="View Profile"
            >
              <div className="relative">
                <div className="w-9 h-9 rounded-full ring-2 ring-teal-600/30 overflow-hidden bg-teal-100 flex items-center justify-center text-teal-800 font-bold text-sm">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                  ) : (
                    user.fullName.charAt(0)
                  )}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
              </div>

              <div>
                <span className="font-bold text-sm text-slate-800 block">
                  Good morning, {user.fullName.split(' ')[0]}
                </span>
                <p className="text-xs text-slate-500 hidden md:block">
                  Your money, moved and grown — instantly.
                </p>
              </div>
            </button>

            <button
              onClick={onOpenKYC}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase transition-all ${
                user.kycTier === 'Tier 3'
                  ? 'bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100'
                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
              title="KYC Verification Status"
            >
              <ShieldCheck className="w-3 h-3 text-teal-600" />
              {user.kycTier}
            </button>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Mobile vs Web Frame Toggle */}
          <button
            onClick={() => setIsMobileFrame(!isMobileFrame)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            title={isMobileFrame ? "Switch to Expanded Web View" : "Switch to Mobile App Preview"}
          >
            {isMobileFrame ? (
              <>
                <Monitor className="w-3.5 h-3.5 text-teal-600" />
                <span>Web View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-teal-600" />
                <span>Mobile Frame</span>
              </>
            )}
          </button>

          {/* Admin Hub */}
          <button
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold border border-teal-200 transition-all shadow-xs"
            title="Open Admin Dashboard & Double-Entry Ledger"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden xs:inline">Admin Hub</span>
          </button>

          {/* Notification Bell */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {/* Auth Lock */}
          <button
            onClick={onOpenAuth}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            title={isAuthenticated ? "Lock Account" : "Sign In"}
          >
            {isAuthenticated ? (
              <Lock className="w-4 h-4 text-teal-600" />
            ) : (
              <User className="w-4 h-4 text-amber-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
