'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { ShieldCheck, Trash2, Clock, User } from 'lucide-react';

export const AuditLogsModule: React.FC = () => {
  const { auditLogs } = useApp();

  return (
    <div className="space-y-6 w-full">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">System Audit Logs & Deleted Job History</h2>
          <p className="text-slate-500 text-sm mt-0.5">Track all administrative actions, deletions, security logs, and transaction audit trails.</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl text-indigo-700 font-bold text-sm flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <span>Audit Trail Active</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Action Type</th>
                <th className="p-4 sm:p-5">Details / Reference</th>
                <th className="p-4 sm:p-5">Performed By</th>
                <th className="p-4 sm:p-5">Timestamp (Manila)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {!auditLogs || auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400">
                    No deleted job orders or audit logs recorded yet. (Deleted jobs will appear here automatically).
                  </td>
                </tr>
              ) : (
                auditLogs.map((log: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 sm:p-5 font-bold text-red-600 flex items-center gap-2">
                      <Trash2 className="w-4 h-4" />
                      <span>{log.action}</span>
                    </td>
                    <td className="p-4 sm:p-5 font-mono text-slate-800">{log.details}</td>
                    <td className="p-4 sm:p-5 font-semibold text-slate-700 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{log.performedBy}</span>
                    </td>
                    <td className="p-4 sm:p-5 text-slate-500 text-xs">{log.timestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
