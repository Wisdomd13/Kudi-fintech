import React, { useState } from 'react';
import { X, QrCode, Camera, Copy, Check, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { UserProfile } from '../types';
import confetti from 'canvas-confetti';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onExecuteQRPay: (recipient: string, amount: number) => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  user,
  onExecuteQRPay,
}) => {
  const [tab, setTab] = useState<'my_qr' | 'scan'>('my_qr');
  const [scannedRecipient, setScannedRecipient] = useState('Fatima Abubakar (@fatima_a)');
  const [payAmount, setPayAmount] = useState('2500');
  const [isScanning, setIsScanning] = useState(false);
  const [scannedSuccess, setScannedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScannedSuccess(true);
    }, 1500);
  };

  const handleConfirmQRPay = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(payAmount);
    if (!amt || amt <= 0) return;

    onExecuteQRPay(scannedRecipient, amt);
    try { confetti({ particleCount: 60 }); } catch (e) {}
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#042F2C] border border-teal-700/60 rounded-2xl p-5 sm:p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 mb-3">
          <QrCode className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-white">QR Code Payments</h3>
        <p className="text-xs text-teal-200 mb-4">Instant contactless payments & receipts</p>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-teal-950/70 border border-teal-800/60 rounded-xl mb-5 text-xs font-bold">
          <button
            onClick={() => setTab('my_qr')}
            className={`py-2 rounded-lg transition-all ${
              tab === 'my_qr' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
            }`}
          >
            My Receive QR Code
          </button>
          <button
            onClick={() => setTab('scan')}
            className={`py-2 rounded-lg transition-all ${
              tab === 'scan' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
            }`}
          >
            Scan to Pay
          </button>
        </div>

        {/* MY QR CODE TAB */}
        {tab === 'my_qr' && (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-white text-slate-950 inline-block shadow-xl relative border-4 border-emerald-400">
              {/* Simulated High-Res QR SVG */}
              <svg className="w-48 h-48 mx-auto" viewBox="0 0 100 100" fill="currentColor">
                <path d="M0,0 h30 v30 h-30 z M5,5 h20 v20 h-20 z M10,10 h10 v10 h-10 z" />
                <path d="M70,0 h30 v30 h-30 z M75,5 h20 v20 h-20 z M80,10 h10 v10 h-10 z" />
                <path d="M0,70 h30 v30 h-30 z M5,75 h20 v20 h-20 z M10,80 h10 v10 h-10 z" />
                <rect x="35" y="10" width="20" height="10" />
                <rect x="40" y="25" width="15" height="15" />
                <rect x="65" y="35" width="25" height="10" />
                <rect x="10" y="40" width="15" height="20" />
                <rect x="35" y="50" width="30" height="15" />
                <rect x="75" y="70" width="15" height="25" />
                <rect x="45" y="75" width="20" height="20" />
              </svg>
              <div className="mt-3 text-center">
                <p className="font-extrabold text-sm text-slate-900">{user.fullName}</p>
                <p className="text-xs font-mono text-emerald-700 font-bold">{user.kudiTag}</p>
              </div>
            </div>

            <p className="text-xs text-teal-200/90">
              Show this QR code to any Kudi merchant or user to receive money instantly into your account.
            </p>
          </div>
        )}

        {/* SCAN TO PAY TAB */}
        {tab === 'scan' && (
          <div className="space-y-4">
            {!scannedSuccess ? (
              <div className="p-8 rounded-2xl bg-teal-950 border-2 border-dashed border-teal-600/60 relative overflow-hidden text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto mb-3 animate-pulse">
                  <Camera className="w-8 h-8" />
                </div>
                <p className="text-sm font-bold text-white">Camera Viewfinder</p>
                <p className="text-xs text-teal-300 mt-1 mb-4">Point your camera at a merchant or user QR code</p>

                <button
                  type="button"
                  onClick={handleSimulateScan}
                  disabled={isScanning}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all shadow-md active:scale-95"
                >
                  {isScanning ? 'Scanning Code...' : 'Simulate Scanning Merchant QR'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmQRPay} className="space-y-4 text-left">
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3">
                  <UserCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-teal-300 uppercase font-semibold">QR Merchant Resolved</span>
                    <p className="text-sm font-bold text-emerald-300">{scannedRecipient}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Amount to Pay (₦)</label>
                  <input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-lg font-bold text-white focus:outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95"
                >
                  Pay ₦{parseFloat(payAmount || '0').toLocaleString()} to Merchant
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
