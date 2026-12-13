'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { DollarSign, FileText, CheckCircle2, Shield, Edit3, Save } from 'lucide-react';

export const PayrollModule: React.FC = () => {
  const { employees, currentUser } = useApp();
  const [monthlyPayouts, setMonthlyPayouts] = useState<{ [id: string]: string }>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_monthly_payouts');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    const initial: { [id: string]: string } = {};
    employees.forEach(e => {
      initial[e.id] = (e.baseSalary || 0).toString();
    });
    return initial;
  });

  const [toastMsg, setToastMsg] = useState('');

  const isAdminOrOwnerOrHR = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER' || currentUser?.role === 'HR';

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handlePayoutChange = (id: string, val: string) => {
    const updated = { ...monthlyPayouts, [id]: val };
    setMonthlyPayouts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('cnet_monthly_payouts', JSON.stringify(updated));
    }
  };

  return (
    <div className="space-y-6 w-full pb-12">
      {toastMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Payroll Management & Monthly Salary Entry</h2>
          <p className="text-slate-500 text-sm mt-0.5">Admin, Owner, and HR can manually input and adjust exact monthly salary disbursements for each employee.</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-emerald-700 font-bold text-sm flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600" />
          <span>Cutoff: Dec 1 - Dec 15, 2026</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hourly Rate Rules (Reference)</p>
          <div className="text-xs space-y-1 text-slate-600 font-medium">
            <p>• 8:00 AM – 11:00 AM: <span className="font-bold text-slate-900">₱90 / hour</span></p>
            <p>• 11:01 AM onwards: <span className="font-bold text-slate-900">₱80 / hour</span></p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Manual Monthly Input</p>
          <p className="text-xs text-slate-600">Type directly into the monthly salary input column to record each staff member&apos;s payout every month.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Employee Name</th>
                <th className="p-4 sm:p-5">Position / Role</th>
                <th className="p-4 sm:p-5">Statutory (SSS/PhilHealth)</th>
                <th className="p-4 sm:p-5">Manual Monthly Salary Input (₱)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {employees.map((emp) => {
                const statutory = emp.role === 'TECHNICIAN' ? 500 : 1200;
                const payoutVal = monthlyPayouts[emp.id] ?? emp.baseSalary.toString();

                return (
                  <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 sm:p-5 font-semibold text-slate-800 flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                        {emp.fullName[0]}
                      </div>
                      <span>{emp.fullName}</span>
                      {emp.fullName === 'Christian Saruna' && (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold">Developer</span>
                      )}
                    </td>
                    <td className="p-4 sm:p-5 text-slate-600">{emp.position} ({emp.role})</td>
                    <td className="p-4 sm:p-5 font-mono text-red-600">-₱{statutory.toLocaleString()}</td>
                    <td className="p-4 sm:p-5 font-mono">
                      {isAdminOrOwnerOrHR ? (
                        <div className="flex items-center gap-2 max-w-xs">
                          <span className="text-emerald-600 font-bold">₱</span>
                          <input
                            type="number"
                            value={payoutVal}
                            onChange={(e) => {
                              handlePayoutChange(emp.id, e.target.value);
                              showToast(`Updated monthly salary for ${emp.fullName}`);
                            }}
                            placeholder="Enter monthly salary"
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-black text-slate-900 font-mono focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                          />
                        </div>
                      ) : (
                        <span className="font-black text-slate-900">₱{Number(payoutVal || 0).toLocaleString()}.00</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
