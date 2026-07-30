import React, { useState } from 'react';
import { X, ShieldCheck, Database, AlertTriangle, Activity, Lock, Search, CheckCircle2, RefreshCw, FileText } from 'lucide-react';
import { DoubleEntryRecord, Transaction, DisputeItem } from '../types';
import { computeLedgerSummary } from '../utils/ledgerEngine';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  ledger: DoubleEntryRecord[];
  transactions: Transaction[];
  disputes: DisputeItem[];
  onResolveDispute: (disputeId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  ledger,
  transactions,
  disputes,
  onResolveDispute,
}) => {
  const [tab, setTab] = useState<'ledger' | 'fraud' | 'disputes' | 'health'>('ledger');
  const [searchLedger, setSearchLedger] = useState('');

  if (!isOpen) return null;

  const ledgerSummary = computeLedgerSummary(ledger);

  const filteredLedger = ledger.filter((rec) =>
    rec.narration.toLowerCase().includes(searchLedger.toLowerCase()) ||
    rec.debitAccount.toLowerCase().includes(searchLedger.toLowerCase()) ||
    rec.creditAccount.toLowerCase().includes(searchLedger.toLowerCase()) ||
    rec.transactionRef.toLowerCase().includes(searchLedger.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-4xl bg-[#042F2C] border border-teal-700/60 rounded-2xl p-5 sm:p-6 text-white shadow-2xl relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-teal-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                Kudi Operations & Ledger Admin Hub
                <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] uppercase">
                  Live
                </span>
              </h3>
              <p className="text-xs text-teal-200">Double-Entry Ledger Audit & Anti-Fraud Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                ledgerSummary.ledgerBalanced
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                  : 'bg-rose-500/20 text-rose-300 border-rose-400/50'
              }`}
            >
              {ledgerSummary.ledgerBalanced ? '✓ Ledger Balanced (ΣDb = ΣCr)' : '⚠ Ledger Imbalance'}
            </span>
          </div>
        </div>

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="p-3.5 rounded-xl bg-teal-950 border border-teal-800">
            <span className="text-[10px] text-teal-300 font-semibold uppercase block mb-1">Processed Volume</span>
            <span className="text-lg font-extrabold text-emerald-400 font-mono">
              ₦{ledgerSummary.totalDebitsAllAccounts.toLocaleString()}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-teal-950 border border-teal-800">
            <span className="text-[10px] text-teal-300 font-semibold uppercase block mb-1">Ledger Audit Entries</span>
            <span className="text-lg font-extrabold text-white font-mono">{ledger.length} Records</span>
          </div>

          <div className="p-3.5 rounded-xl bg-teal-950 border border-teal-800">
            <span className="text-[10px] text-teal-300 font-semibold uppercase block mb-1">Success Rate</span>
            <span className="text-lg font-extrabold text-emerald-300 font-mono">99.85%</span>
          </div>

          <div className="p-3.5 rounded-xl bg-teal-950 border border-teal-800">
            <span className="text-[10px] text-teal-300 font-semibold uppercase block mb-1">Risk & Disputes</span>
            <span className="text-lg font-extrabold text-amber-300 font-mono">
              {disputes.filter((d) => d.status === 'open').length} Pending
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-teal-800 mb-5 text-xs font-bold">
          <button
            onClick={() => setTab('ledger')}
            className={`py-2 px-4 border-b-2 transition-all ${
              tab === 'ledger'
                ? 'border-emerald-400 text-emerald-300 bg-teal-900/40'
                : 'border-transparent text-teal-300/70 hover:text-white'
            }`}
          >
            Double-Entry Ledger Log ({ledger.length})
          </button>
          <button
            onClick={() => setTab('fraud')}
            className={`py-2 px-4 border-b-2 transition-all ${
              tab === 'fraud'
                ? 'border-emerald-400 text-emerald-300 bg-teal-900/40'
                : 'border-transparent text-teal-300/70 hover:text-white'
            }`}
          >
            Fraud Detection Rules
          </button>
          <button
            onClick={() => setTab('disputes')}
            className={`py-2 px-4 border-b-2 transition-all ${
              tab === 'disputes'
                ? 'border-emerald-400 text-emerald-300 bg-teal-900/40'
                : 'border-transparent text-teal-300/70 hover:text-white'
            }`}
          >
            Disputes & Refunds ({disputes.length})
          </button>
        </div>

        {/* TAB 1: LEDGER LOG TABLE */}
        {tab === 'ledger' && (
          <div className="space-y-3">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-teal-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search accounts or hashes..."
                value={searchLedger}
                onChange={(e) => setSearchLedger(e.target.value)}
                className="w-full bg-teal-950 border border-teal-700/60 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-teal-800/80">
              <table className="w-full text-left text-xs text-teal-200">
                <thead className="bg-teal-950 text-teal-300 font-mono text-[11px] uppercase border-b border-teal-800">
                  <tr>
                    <th className="p-3">Ref & Time</th>
                    <th className="p-3">Debit Account (Dr)</th>
                    <th className="p-3">Credit Account (Cr)</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Audit Hash</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-900/60 font-mono text-[11px]">
                  {filteredLedger.map((rec) => (
                    <tr key={rec.id} className="hover:bg-teal-900/40 transition-colors">
                      <td className="p-3">
                        <span className="font-bold text-white block">{rec.transactionRef}</span>
                        <span className="text-[10px] text-teal-400">{rec.timestamp.slice(11, 19)}</span>
                      </td>
                      <td className="p-3 text-rose-300">
                        <span>{rec.debitAccount}</span>
                        <span className="block text-[10px] text-teal-400 truncate max-w-[140px]">
                          {rec.debitAccountName}
                        </span>
                      </td>
                      <td className="p-3 text-emerald-300">
                        <span>{rec.creditAccount}</span>
                        <span className="block text-[10px] text-teal-400 truncate max-w-[140px]">
                          {rec.creditAccountName}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-white">
                        ₦{rec.amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-[9px] text-teal-400/90 font-mono truncate max-w-[120px]">
                        {rec.auditHash}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: FRAUD DETECTION RULES */}
        {tab === 'fraud' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-teal-950 border border-teal-800 space-y-3">
              <h4 className="font-bold text-sm text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" /> Active Anti-Money Laundering (AML) Rules
              </h4>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-teal-900/50 border border-teal-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">Velocity Cap: Max 5 transfers per 10 minutes</span>
                    <span className="text-teal-300 text-[11px]">Automatically locks account if triggered</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                    ACTIVE
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-teal-900/50 border border-teal-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">High Value Outflow Alert (&gt; ₦2,000,000)</span>
                    <span className="text-teal-300 text-[11px]">Requires PIN + Biometric secondary check</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                    ACTIVE
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-teal-900/50 border border-teal-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">New Device / Unverified IP Geolocation</span>
                    <span className="text-teal-300 text-[11px]">Triggers SMS OTP fallback mandate</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                    ACTIVE
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DISPUTES & CHARGEBACKS */}
        {tab === 'disputes' && (
          <div className="space-y-3">
            {disputes.map((disp) => (
              <div
                key={disp.id}
                className="p-4 rounded-xl bg-teal-950 border border-teal-800 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm text-white">{disp.userName}</span>
                    <span className="text-xs text-teal-300">({disp.userPhone})</span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                        disp.status === 'resolved'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {disp.status}
                    </span>
                  </div>
                  <p className="text-xs text-teal-200">{disp.issue}</p>
                  <span className="text-[10px] font-mono text-teal-400 mt-1 block">Ref: {disp.transactionRef}</span>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm font-extrabold text-white block mb-2">
                    ₦{disp.amount.toLocaleString()}
                  </span>
                  {disp.status === 'open' && (
                    <button
                      onClick={() => onResolveDispute(disp.id)}
                      className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                    >
                      Resolve Dispute
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
