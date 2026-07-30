import React from 'react';
import {
  Smartphone,
  Wifi,
  Zap,
  Tv,
  Globe,
  PiggyBank,
  Banknote,
  Dices,
  CreditCard,
  QrCode,
  Gift,
  Flame,
} from 'lucide-react';
import { ActiveModal } from '../types';

interface QuickServicesGridProps {
  onOpenModal: (modal: ActiveModal) => void;
}

export const QuickServicesGrid: React.FC<QuickServicesGridProps> = ({ onOpenModal }) => {
  const services = [
    {
      id: 'airtime',
      label: 'Airtime',
      badge: '2% Back',
      icon: Smartphone,
      color: 'bg-orange-100 text-orange-600',
      action: () => onOpenModal('airtime'),
    },
    {
      id: 'data',
      label: 'Data Bundles',
      badge: 'Hot',
      icon: Wifi,
      color: 'bg-blue-100 text-blue-600',
      action: () => onOpenModal('data'),
    },
    {
      id: 'electricity',
      label: 'Electricity',
      badge: null,
      icon: Zap,
      color: 'bg-yellow-100 text-yellow-600',
      action: () => onOpenModal('bills'),
    },
    {
      id: 'cable',
      label: 'TV & Cable',
      badge: null,
      icon: Tv,
      color: 'bg-purple-100 text-purple-600',
      action: () => onOpenModal('bills'),
    },
    {
      id: 'safebox',
      label: 'SafeBox',
      badge: '15% p.a.',
      icon: PiggyBank,
      color: 'bg-emerald-100 text-emerald-700',
      action: () => onOpenModal('savings_create'),
    },
    {
      id: 'loans',
      label: 'Instant Capital',
      badge: 'Instant',
      icon: Banknote,
      color: 'bg-indigo-100 text-indigo-600',
      action: () => onOpenModal('loan'),
    },
    {
      id: 'betting',
      label: 'Betting Topup',
      badge: null,
      icon: Dices,
      color: 'bg-rose-100 text-rose-600',
      action: () => onOpenModal('betting'),
    },
    {
      id: 'cards',
      label: 'Virtual Card',
      badge: 'USD',
      icon: CreditCard,
      color: 'bg-sky-100 text-sky-600',
      action: () => onOpenModal('receipt'),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-3.5">
        <h2 className="text-lg font-bold text-slate-800">Quick Services</h2>
        <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md">
          0% Fee Transactions
        </span>
      </div>

      <div className="grid grid-cols-2 xs:grid-cols-4 gap-3 sm:gap-4">
        {services.map((srv) => {
          const Icon = srv.icon;
          return (
            <div
              key={srv.id}
              onClick={srv.action}
              className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-teal-300 transition-all cursor-pointer group text-center shadow-xs hover:shadow-md relative"
            >
              {srv.badge && (
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white font-extrabold text-[9px] shadow-xs">
                  {srv.badge}
                </span>
              )}
              <div className={`w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform ${srv.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-700 block truncate">
                {srv.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
