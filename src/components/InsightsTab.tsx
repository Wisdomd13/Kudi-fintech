import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Sparkles, TrendingUp, ShieldCheck, AlertCircle, Bot, ArrowRight, BrainCircuit } from 'lucide-react';

interface InsightsTabProps {
  currentBalance: number;
}

export const InsightsTab: React.FC<InsightsTabProps> = ({ currentBalance }) => {
  const [aiPrompt, setAiPrompt] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiResponse, setAiResponse] = useState<{
    advice: string;
    healthScore: number;
    spendingInsight: string;
    suggestedAction: string;
  }>({
    advice: 'Your wallet health score is 88/100! Your cash flow is healthy with 28% allocated to high-yield SafeBox savings.',
    healthScore: 88,
    spendingInsight: 'Transfers & Utilities comprise 65% of your monthly outflows.',
    suggestedAction: 'Lock ₦50,000 into SafeBox 15% p.a. vault to earn ₦616 compound interest this month.',
  });

  const categoryData = [
    { name: 'Transfers', value: 50000, color: '#10B981' },
    { name: 'Bills & DisCo', value: 35000, color: '#0D9488' },
    { name: 'Airtime & Data', value: 15000, color: '#3B82F6' },
    { name: 'SafeBox Savings', value: 50000, color: '#F59E0B' },
    { name: 'Shopping & Food', value: 25000, color: '#8B5CF6' },
  ];

  const monthlyTrendData = [
    { month: 'Mar', income: 280000, expense: 120000 },
    { month: 'Apr', income: 320000, expense: 145000 },
    { month: 'May', income: 310000, expense: 130000 },
    { month: 'Jun', income: 340000, expense: 160000 },
    { month: 'Jul', income: 350000, expense: 142500 },
  ];

  const handleAskAiCoach = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoadingAi(true);

    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: aiPrompt || 'Give me a personalized financial health breakdown and savings tips.',
          currentBalance,
          monthlySpend: 142500,
          categoryBreakdown: { Transfers: 50000, Bills: 35000, Airtime: 15000, Savings: 50000 },
        }),
      });

      const data = await res.json();
      if (data.advice) {
        setAiResponse(data);
      }
    } catch (err) {
      console.error('AI Coach call error:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* AI Financial Coach Box */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#053E3B] via-[#084D48] to-[#042F2C] border border-emerald-500/40 text-white shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white flex items-center gap-1.5">
                Kudi AI Financial Coach
                <span className="px-2 py-0.2 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] uppercase tracking-wider font-extrabold border border-emerald-400/40">
                  Gemini Powered
                </span>
              </h3>
              <p className="text-xs text-teal-200">Personalized wealth & budgeting advice</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-teal-300 uppercase font-semibold block">Health Score</span>
            <span className="text-xl font-extrabold text-emerald-400 font-mono">
              {aiResponse.healthScore}/100
            </span>
          </div>
        </div>

        {/* Advice Banner */}
        <div className="p-3.5 rounded-xl bg-teal-950/70 border border-teal-700/60 mb-4 space-y-2 text-xs">
          <p className="text-teal-100 leading-relaxed font-medium">{aiResponse.advice}</p>
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Insight: {aiResponse.spendingInsight}</span>
          </div>
        </div>

        {/* AI Prompt Input */}
        <form onSubmit={handleAskAiCoach} className="flex gap-2">
          <input
            type="text"
            placeholder="Ask Kudi AI e.g. 'How can I save ₦100,000 for rent in 3 months?'"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            className="flex-1 bg-teal-950/80 border border-teal-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder-teal-600 focus:outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            disabled={loadingAi}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all shadow-md active:scale-95 flex items-center gap-1 shrink-0"
          >
            {loadingAi ? (
              <span className="animate-pulse">Analyzing...</span>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Spending Category Pie Chart */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#053E3B]/80 border border-teal-800/50 shadow-md">
        <h4 className="font-bold text-sm text-white mb-3">Monthly Outflow Breakdown</h4>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val: any) => [`₦${val.toLocaleString()}`, 'Amount']}
                contentStyle={{ backgroundColor: '#042F2C', borderColor: '#0D5C58', borderRadius: '12px', color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
          {categoryData.map((item) => (
            <div key={item.name} className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-teal-200 truncate">{item.name}</span>
              <span className="font-bold text-white ml-auto">₦{(item.value / 1000).toFixed(0)}k</span>
            </div>
          ))}
        </div>
      </div>

      {/* Income vs Expense Bar Chart */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#053E3B]/80 border border-teal-800/50 shadow-md">
        <h4 className="font-bold text-sm text-white mb-3">Income vs Expense Trend (Last 5 Months)</h4>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrendData}>
              <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={10} tickFormatter={(v) => `₦${v / 1000}k`} />
              <Tooltip
                formatter={(val: any) => [`₦${val.toLocaleString()}`, '']}
                contentStyle={{ backgroundColor: '#042F2C', borderColor: '#0D5C58', borderRadius: '12px', color: '#fff' }}
              />
              <Bar dataKey="income" fill="#10B981" name="Inflow" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#F43F5E" name="Outflow" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
