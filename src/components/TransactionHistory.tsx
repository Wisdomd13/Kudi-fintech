import React, { useState } from 'react';
import { Search, ArrowUpRight, ArrowDownLeft, Filter, Receipt, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Transaction } from '../types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  onSelectTransaction,
}) => {
  const [filter, setFilter] = useState<'all' | 'inflow' | 'outflow' | 'bills' | 'savings'>('all');
  const [search, setSearch] = useState('');

  const filtered = transactions.filter((tx) => {
    // Search query
    const matchSearch =
      tx.title.toLowerCase().includes(search.toLowerCase()) ||
      tx.reference.toLowerCase().includes(search.toLowerCase()) ||
      (tx.recipient && tx.recipient.toLowerCase().includes(search.toLowerCase()));

    if (!matchSearch) return false;

    if (filter === 'inflow') return tx.type === 'add' || tx.type === 'loan' || tx.type === 'reward';
    if (filter === 'outflow') return tx.type === 'send' || tx.type === 'withdraw';
    if (filter === 'bills') return tx.type === 'bill' || tx.type === 'airtime' || tx.type === 'data';
    if (filter === 'savings') return tx.type === 'savings';

    return true;
  });

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Receipt className="w-5 h-5 text-teal-600" />
          Recent Transactions
        </h2>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none mb-3">
        {[
          { id: 'all', label: 'All Activity' },
          { id: 'inflow', label: 'Inflows (+)' },
          { id: 'outflow', label: 'Transfers (-)' },
          { id: 'bills', label: 'Bills & Airtime' },
          { id: 'savings', label: 'SafeBox' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setFilter(item.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              filter === item.id
                ? 'bg-teal-600 text-white font-bold shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* List Feed */}
      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs font-medium">
            No transactions found matching your criteria.
          </div>
        ) : (
          filtered.map((tx) => {
            const isCredit = tx.type === 'add' || tx.type === 'loan' || tx.type === 'reward';

            return (
              <div
                key={tx.id}
                onClick={() => onSelectTransaction(tx)}
                className="p-3.5 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-between group shadow-2xs"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-sm ${
                      isCredit
                        ? 'bg-teal-100 text-teal-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tx.title.slice(0, 2).toUpperCase()}
                  </div>

                  <div>
                    <p className="font-bold text-sm text-slate-800 group-hover:text-teal-700 transition-colors">
                      {tx.title}
                    </p>
                    <p className="text-xs text-slate-500 font-medium">{tx.subtitle || tx.date}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className={`font-bold text-sm block ${
                      isCredit ? 'text-teal-600' : 'text-slate-800'
                    }`}
                  >
                    {isCredit ? '+' : '-'} ₦{tx.amount.toLocaleString()}
                  </p>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Successful
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
