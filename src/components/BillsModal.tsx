import React, { useState } from 'react';
import { X, Smartphone, Wifi, Zap, Tv, Globe, CheckCircle2, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { ELECTRICITY_PROVIDERS, CABLE_PROVIDERS } from '../data/mockData';
import { PINPadModal } from './PINPadModal';
import confetti from 'canvas-confetti';

interface BillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: 'airtime' | 'data' | 'electricity' | 'cable' | 'internet';
  userBalance: number;
  userPhone: string;
  onExecuteBill: (data: {
    title: string;
    billerName: string;
    amount: number;
    fee: number;
    cashBack?: number;
    tokenGenerated?: string;
    category: 'Airtime & Data' | 'Bills & Utilities';
  }) => void;
}

export const BillsModal: React.FC<BillsModalProps> = ({
  isOpen,
  onClose,
  initialType = 'airtime',
  userBalance,
  userPhone,
  onExecuteBill,
}) => {
  const [billType, setBillType] = useState<'airtime' | 'data' | 'electricity' | 'cable' | 'internet'>(initialType);
  
  // Airtime/Data state
  const [telco, setTelco] = useState('MTN');
  const [phone, setPhone] = useState(userPhone.replace('+234 ', '0').replace(/ /g, ''));
  const [airtimeAmount, setAirtimeAmount] = useState('1000');
  const [selectedDataPlan, setSelectedDataPlan] = useState('2.5GB (30 Days) - ₦1,000');

  // Electricity state
  const [selectedDisco, setSelectedDisco] = useState(ELECTRICITY_PROVIDERS[0].name);
  const [meterNumber, setMeterNumber] = useState('45001928371');
  const [elecAmount, setElecAmount] = useState('5000');

  // Cable state
  const [selectedCable, setSelectedCable] = useState(CABLE_PROVIDERS[0].name);
  const [smartcardNum, setSmartcardNum] = useState('1029384756');
  const [selectedCablePlan, setSelectedCablePlan] = useState(CABLE_PROVIDERS[0].plans[2]);

  const [showPinModal, setShowPinModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const getBillSummary = () => {
    if (billType === 'airtime') {
      const amt = parseFloat(airtimeAmount) || 0;
      return {
        title: `${telco} VTU Airtime`,
        billerName: `${telco} Nigeria`,
        amount: amt,
        fee: 0,
        cashBack: Math.round(amt * 0.02),
        category: 'Airtime & Data' as const,
      };
    }
    if (billType === 'data') {
      const amt = parseInt(selectedDataPlan.split('₦')[1]?.replace(/,/g, '') || '1000', 10);
      return {
        title: `${telco} ${selectedDataPlan.split(' - ')[0]} Data`,
        billerName: `${telco} Data`,
        amount: amt,
        fee: 0,
        cashBack: Math.round(amt * 0.02),
        category: 'Airtime & Data' as const,
      };
    }
    if (billType === 'electricity') {
      const amt = parseFloat(elecAmount) || 0;
      // Generate 20-digit prepaid token
      const token = Array.from({ length: 5 }, () => Math.floor(1000 + Math.random() * 9000)).join(' - ');
      return {
        title: `${selectedDisco} Token`,
        billerName: selectedDisco,
        amount: amt,
        fee: 100,
        tokenGenerated: token,
        category: 'Bills & Utilities' as const,
      };
    }
    if (billType === 'cable') {
      const amt = parseInt(selectedCablePlan.split('₦')[1]?.replace(/,/g, '')?.replace(')', '') || '12500', 10);
      return {
        title: `${selectedCable} ${selectedCablePlan.split(' (')[0]}`,
        billerName: selectedCable,
        amount: amt,
        fee: 50,
        category: 'Bills & Utilities' as const,
      };
    }
    // internet
    return {
      title: 'Spectranet 4G LTE Topup',
      billerName: 'Spectranet Nigeria',
      amount: 10000,
      fee: 0,
      category: 'Bills & Utilities' as const,
    };
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    const summary = getBillSummary();
    if (summary.amount + summary.fee > userBalance) {
      setErrorMsg('Insufficient wallet balance');
      return;
    }
    setErrorMsg('');
    setShowPinModal(true);
  };

  const handlePinSuccess = () => {
    setShowPinModal(false);
    const summary = getBillSummary();
    onExecuteBill(summary);

    try { confetti({ particleCount: 60, spread: 55 }); } catch (e) {}

    onClose();
  };

  const summary = getBillSummary();

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
        <div className="w-full max-w-lg bg-[#042F2C] border border-teal-700/60 rounded-2xl p-5 sm:p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-teal-300 hover:text-white hover:bg-teal-900/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Pay Bills & Recharges</h3>
              <p className="text-xs text-teal-200">Instant delivery with 2% cashback on airtime</p>
            </div>
          </div>

          {/* Bill Category Navigation */}
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-teal-950/70 border border-teal-800/60 rounded-xl mb-5 text-[11px] font-bold">
            <button
              onClick={() => setBillType('airtime')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                billType === 'airtime' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Airtime</span>
            </button>
            <button
              onClick={() => setBillType('data')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                billType === 'data' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>Data</span>
            </button>
            <button
              onClick={() => setBillType('electricity')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                billType === 'electricity' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Electricity</span>
            </button>
            <button
              onClick={() => setBillType('cable')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                billType === 'cable' ? 'bg-emerald-500 text-slate-950' : 'text-teal-200 hover:text-white'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>Cable TV</span>
            </button>
          </div>

          <form onSubmit={handleProceed} className="space-y-4">
            {/* Airtime Form */}
            {billType === 'airtime' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1.5">Select Network Provider</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['MTN', 'Airtel', 'Glo', '9mobile'].map((net) => (
                      <button
                        key={net}
                        type="button"
                        onClick={() => setTelco(net)}
                        className={`py-2 rounded-xl font-bold text-xs border transition-all ${
                          telco === net
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                            : 'bg-teal-950 text-teal-300 border-teal-800'
                        }`}
                      >
                        {net}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Amount (₦)</label>
                  <input
                    type="number"
                    value={airtimeAmount}
                    onChange={(e) => setAirtimeAmount(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-lg font-bold text-white focus:outline-none focus:border-emerald-400"
                    min="50"
                    required
                  />
                  <div className="flex gap-2 mt-2">
                    {[200, 500, 1000, 2000, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAirtimeAmount(amt.toString())}
                        className="flex-1 py-1 rounded-lg bg-teal-900/60 hover:bg-teal-800 border border-teal-700/50 text-xs font-bold text-teal-200"
                      >
                        ₦{amt}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Data Bundle Form */}
            {billType === 'data' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1.5">Select Network</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['MTN', 'Airtel', 'Glo', '9mobile'].map((net) => (
                      <button
                        key={net}
                        type="button"
                        onClick={() => setTelco(net)}
                        className={`py-2 rounded-xl font-bold text-xs border transition-all ${
                          telco === net
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                            : 'bg-teal-950 text-teal-300 border-teal-800'
                        }`}
                      >
                        {net}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Choose Data Plan</label>
                  <select
                    value={selectedDataPlan}
                    onChange={(e) => setSelectedDataPlan(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                  >
                    <option value="1GB (1 Day) - ₦300">1GB (1 Day) - ₦300</option>
                    <option value="2.5GB (30 Days) - ₦1,000">2.5GB (30 Days) - ₦1,000</option>
                    <option value="10GB (30 Days) - ₦3,000">10GB (30 Days) - ₦3,000</option>
                    <option value="50GB (30 Days) - ₦12,000">50GB (30 Days) - ₦12,000</option>
                  </select>
                </div>
              </>
            )}

            {/* Electricity Form */}
            {billType === 'electricity' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Distribution Company (DisCo)</label>
                  <select
                    value={selectedDisco}
                    onChange={(e) => setSelectedDisco(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                  >
                    {ELECTRICITY_PROVIDERS.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Meter Number (Prepaid)</label>
                  <input
                    type="text"
                    value={meterNumber}
                    onChange={(e) => setMeterNumber(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
                    required
                  />
                  <p className="text-[11px] text-emerald-300 font-semibold mt-1">
                    Verified Customer: Sodiq Ogunleye (Single Phase Prepaid)
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Purchase Amount (₦)</label>
                  <input
                    type="number"
                    value={elecAmount}
                    onChange={(e) => setElecAmount(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-lg font-bold text-white focus:outline-none focus:border-emerald-400"
                    min="500"
                    required
                  />
                </div>
              </>
            )}

            {/* Cable TV Form */}
            {billType === 'cable' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Cable Provider</label>
                  <select
                    value={selectedCable}
                    onChange={(e) => setSelectedCable(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                  >
                    {CABLE_PROVIDERS.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">SmartCard / IUC Number</label>
                  <input
                    type="text"
                    value={smartcardNum}
                    onChange={(e) => setSmartcardNum(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-200 mb-1">Select Subscription Package</label>
                  <select
                    value={selectedCablePlan}
                    onChange={(e) => setSelectedCablePlan(e.target.value)}
                    className="w-full bg-teal-950 border border-teal-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                  >
                    {CABLE_PROVIDERS.find((c) => c.name === selectedCable)?.plans.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Total breakdown */}
            <div className="p-3.5 rounded-xl bg-teal-950/70 border border-teal-800/70 text-xs space-y-1.5">
              <div className="flex justify-between text-teal-200">
                <span>Bill Amount:</span>
                <span className="font-semibold text-white">₦{summary.amount.toLocaleString()}</span>
              </div>
              {summary.fee > 0 && (
                <div className="flex justify-between text-teal-200">
                  <span>Service Fee:</span>
                  <span className="font-semibold text-amber-300">₦{summary.fee}</span>
                </div>
              )}
              {summary.cashBack && summary.cashBack > 0 ? (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Instant Cashback:</span>
                  <span>+₦{summary.cashBack}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-white font-extrabold pt-1.5 border-t border-teal-800">
                <span>Total Charge:</span>
                <span className="text-emerald-400 text-sm">₦{(summary.amount + summary.fee).toLocaleString()}</span>
              </div>
            </div>

            {errorMsg && <p className="text-xs text-rose-400 font-semibold text-center">{errorMsg}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Pay ₦{(summary.amount + summary.fee).toLocaleString()} Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      <PINPadModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={handlePinSuccess}
        title="Confirm Payment"
        subtitle={`Authorizing ₦${(summary.amount + summary.fee).toLocaleString()} for ${summary.title}`}
      />
    </>
  );
};
