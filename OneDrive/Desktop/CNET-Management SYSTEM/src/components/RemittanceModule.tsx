'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Receipt, Plus, CheckCircle2, Download } from 'lucide-react';

export const RemittanceModule: React.FC = () => {
  const { remittances, addRemittance, currentUser } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [b1000, setB1000] = useState('0');
  const [b500, setB500] = useState('0');
  const [b200, setB200] = useState('0');
  const [b100, setB100] = useState('0');

  const calculatedTotal = (Number(b1000) * 1000) + (Number(b500) * 500) + (Number(b200) * 200) + (Number(b100) * 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRem = {
      id: Date.now().toString(),
      ref: `REM-${Math.floor(1000 + Math.random() * 9000)}`,
      remittedBy: currentUser?.fullName || 'Mc Loba',
      totalAmount: calculatedTotal,
      status: 'PENDING',
      breakdown: { b1000, b500, b200, b100 },
      date: new Date().toISOString().split('T')[0]
    };
    addRemittance(newRem);
    setShowModal(false);
    setB1000('0');
    setB500('0');
    setB200('0');
    setB100('0');
  };

  const exportRemittancesToExcel = () => {
    const headers = ['Reference', 'Remitted By', 'Date', 'Total Amount (PHP)', 'Status'];
    const rows = remittances.map(r => [r.ref, `"${r.remittedBy}"`, r.date, r.totalAmount, r.status]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'cnet_cash_remittances_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Daily Cash Remittance & Denominations</h2>
          <p className="text-slate-500 text-sm mt-0.5">Office staff cash turnover to HR with denomination verification and spreadsheet export.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportRemittancesToExcel}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export to Excel (CSV)</span>
          </button>
          <button
            onClick={() => setShowModal(true)}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>New Cash Remittance</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Reference</th>
                <th className="p-4 sm:p-5">Remitted By</th>
                <th className="p-4 sm:p-5">Date</th>
                <th className="p-4 sm:p-5">Total Amount</th>
                <th className="p-4 sm:p-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {remittances.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">No cash remittances recorded yet.</td>
                </tr>
              ) : (
                remittances.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">{r.ref}</td>
                    <td className="p-4 sm:p-5 font-semibold text-slate-800">{r.remittedBy}</td>
                    <td className="p-4 sm:p-5 font-mono text-slate-600">{r.date}</td>
                    <td className="p-4 sm:p-5 font-mono font-black text-emerald-600">₱{Number(r.totalAmount).toLocaleString()}</td>
                    <td className="p-4 sm:p-5">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 inline-flex items-center gap-1">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Denomination Breakdown & Turnover</h3>
            <p className="text-xs text-slate-500 mb-6">Count physical bills and coins for HR verification.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">₱1,000 Bills</label>
                  <input
                    type="number"
                    value={b1000}
                    onChange={(e) => setB1000(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">₱500 Bills</label>
                  <input
                    type="number"
                    value={b500}
                    onChange={(e) => setB500(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">₱200 Bills</label>
                  <input
                    type="number"
                    value={b200}
                    onChange={(e) => setB200(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">₱100 Bills</label>
                  <input
                    type="number"
                    value={b100}
                    onChange={(e) => setB100(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="p-4 bg-blue-50/80 rounded-2xl border border-blue-100 flex items-center justify-between mt-4">
                <span className="font-extrabold text-blue-900 text-sm">Calculated Total Cash:</span>
                <span className="text-2xl font-black text-emerald-600 font-mono">₱{calculatedTotal.toLocaleString()}.00</span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                >
                  Submit Turnover to HR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
