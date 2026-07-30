import React from 'react';
import { X, Bell, CheckCircle2, ShieldAlert, Sparkles, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-[#042F2C] border-l border-teal-700/60 h-full p-5 text-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-teal-800">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base text-white">Notifications</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onMarkAllRead}
              className="text-[11px] font-semibold text-emerald-300 hover:underline"
            >
              Mark all read
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-3.5 rounded-xl border transition-all ${
                notif.read
                  ? 'bg-teal-950/40 border-teal-800/40 text-teal-300/80'
                  : 'bg-teal-950/90 border-emerald-500/40 text-white shadow-md'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">{notif.title}</span>
                <span className="text-[10px] text-teal-400">{notif.date}</span>
              </div>
              <p className="text-xs text-teal-200/90 leading-relaxed">{notif.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
