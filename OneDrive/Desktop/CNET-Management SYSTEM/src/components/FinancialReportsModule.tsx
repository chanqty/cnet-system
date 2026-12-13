'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { BarChart3, TrendingUp, DollarSign, CreditCard } from 'lucide-react';

export const FinancialReportsModule: React.FC = () => {
  const { collections, expenses } = useApp();

  const totalCollections = collections.reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const cashWithReceipt = collections.filter(c => c.method === 'CASH_WITH_OR').reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const xenditCount = collections.filter(c => c.method === 'XENDIT').reduce((acc, c) => acc + Number(c.amount || 0), 0);

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Comprehensive Financial Reports & Analytics</h2>
          <p className="text-slate-500 text-sm mt-0.5">Real-time collection trends, Xendit digital payouts, cash ledgers, and expense reporting.</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl text-indigo-700 font-bold text-sm flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <span>Analytics Active (₱ / Manila)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Recorded Collections</p>
          <p className="text-3xl font-black text-slate-900 font-mono">₱{totalCollections.toLocaleString()}.00</p>
          <p className="text-xs text-emerald-600 font-semibold">Includes Cash with OR & Xendit</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cash with OR Total</p>
          <p className="text-3xl font-black text-blue-600 font-mono">₱{cashWithReceipt.toLocaleString()}.00</p>
          <p className="text-xs text-slate-500 font-semibold">Physical Remittance Pool</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Xendit Digital Total</p>
          <p className="text-3xl font-black text-purple-600 font-mono">₱{xenditCount.toLocaleString()}.00</p>
          <p className="text-xs text-slate-500 font-semibold">Verified Online Transactions</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900">Financial Performance Overview</h3>
        <p className="text-sm text-slate-600">
          All financial modules are fully synchronized with daily collections, weekly remittances to Ben, Xendit verification, and payroll management. Use the Remittance & Collection Report module to generate printable official reports.
        </p>
      </div>
    </div>
  );
};
