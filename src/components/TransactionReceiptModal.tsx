import React from 'react';
import { X, CheckCircle2, Download, Share2, Copy, ShieldCheck, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Transaction } from '../types';

interface TransactionReceiptModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export const TransactionReceiptModal: React.FC<TransactionReceiptModalProps> = ({
  transaction,
  onClose,
}) => {
  if (!transaction) return null;

  const isCredit = transaction.type === 'add' || transaction.type === 'loan' || transaction.type === 'reward';

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`Kudi Transaction Receipt: ${transaction.reference} - ₦${transaction.amount.toLocaleString()} - ${transaction.title}`);
    alert('Receipt summary copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in print:p-0">
      <div className="w-full max-w-md bg-white text-slate-900 rounded-2xl p-6 shadow-2xl relative border border-slate-200 print:shadow-none print:border-none">
        {/* Close Button (Hidden when printing) */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Receipt Header Brand */}
        <div className="text-center pb-4 border-b border-dashed border-slate-300 mb-4">
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <h2 className="text-2xl font-black text-[#042F2C] tracking-tight font-sans">Kudi</h2>
          </div>
          <p className="text-[11px] font-bold text-teal-800 uppercase tracking-widest">
            Official Transaction Receipt
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Ref: {transaction.reference}</p>
        </div>

        {/* Status Stamp */}
        <div className="text-center my-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mb-2">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="text-3xl font-black text-slate-900 font-mono block">
            {isCredit ? '+' : '-'}₦{transaction.amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
          </span>
          <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] uppercase tracking-wider">
            Transaction Successful
          </span>
        </div>

        {/* Details Grid */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2.5 font-mono mb-4">
          <div className="flex justify-between">
            <span className="text-slate-500">Transaction Type</span>
            <span className="font-bold text-slate-900 uppercase">{transaction.type}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Title / Narration</span>
            <span className="font-bold text-slate-900 text-right max-w-[200px] truncate">{transaction.title}</span>
          </div>

          {transaction.recipient && (
            <div className="flex justify-between">
              <span className="text-slate-500">Beneficiary</span>
              <span className="font-bold text-slate-900 text-right">{transaction.recipient}</span>
            </div>
          )}

          {transaction.bankName && (
            <div className="flex justify-between">
              <span className="text-slate-500">Destination Bank</span>
              <span className="font-bold text-slate-900">{transaction.bankName}</span>
            </div>
          )}

          {transaction.accountNumber && (
            <div className="flex justify-between">
              <span className="text-slate-500">Account Number</span>
              <span className="font-bold text-slate-900">{transaction.accountNumber}</span>
            </div>
          )}

          {transaction.tokenGenerated && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-center my-1">
              <span className="text-[10px] text-emerald-800 font-bold uppercase block mb-1">Prepaid Token</span>
              <span className="text-sm font-extrabold text-slate-900 tracking-wider font-mono">
                {transaction.tokenGenerated}
              </span>
            </div>
          )}

          <div className="flex justify-between">
            <span className="text-slate-500">Date & Time</span>
            <span className="font-semibold text-slate-800">{transaction.date}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-500">Service Fee</span>
            <span className="font-semibold text-slate-800">
              {transaction.fee === 0 ? 'FREE (₦0.00)' : `₦${transaction.fee}`}
            </span>
          </div>

          <div className="flex justify-between border-t border-slate-200 pt-2">
            <span className="text-slate-500">Ledger Audit ID</span>
            <span className="font-mono text-[10px] text-emerald-700 font-bold">{transaction.doubleEntryRef}</span>
          </div>
        </div>

        {/* Security Seal Footer */}
        <div className="text-center pt-2 border-t border-dashed border-slate-300 text-[10px] text-slate-500 space-y-1">
          <p className="font-semibold flex items-center justify-center gap-1 text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Issued by Kudi Microfinance Bank • Regulated by CBN / NDIC Insured
          </p>
          <p className="text-[9px]">Your money, moved and grown — instantly.</p>
        </div>

        {/* Actions (Hidden when printing) */}
        <div className="grid grid-cols-2 gap-3 mt-5 print:hidden">
          <button
            onClick={handleShare}
            className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <Share2 className="w-4 h-4" /> Share Receipt
          </button>
          <button
            onClick={handlePrint}
            className="py-2.5 px-3 rounded-xl bg-[#042F2C] hover:bg-[#084D48] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md"
          >
            <Download className="w-4 h-4 text-emerald-400" /> Save PDF / Print
          </button>
        </div>
      </div>
    </div>
  );
};
