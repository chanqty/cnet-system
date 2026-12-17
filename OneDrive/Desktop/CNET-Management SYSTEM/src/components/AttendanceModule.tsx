'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Calendar, Clock, CheckCircle2, UserCheck, AlertCircle, FileText } from 'lucide-react';

export const AttendanceModule: React.FC = () => {
  const { employees, currentUser, attendanceRecords, saveAttendanceRecord } = useApp();

  const [activeTab, setActiveTab] = useState<'MY_ATTENDANCE' | 'ALL_STAFF_ATTENDANCE'>('MY_ATTENDANCE');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [toastMsg, setToastMsg] = useState('');

  const isAdminOrOwnerOrHR = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER' || currentUser?.role === 'HR';

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 5000);
  };

  const handleTimeIn = async () => {
    const today = new Date().toISOString().split('T')[0];
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Calculate late minutes if timeIn is past 9:00 AM
    const now = new Date();
    const target9AM = new Date();
    target9AM.setHours(9, 0, 0, 0);

    let lateMins = 0;
    if (now > target9AM) {
      lateMins = Math.floor((now.getTime() - target9AM.getTime()) / (1000 * 60));
    }

    const newRecord = {
      id: Date.now().toString(),
      employeeName: currentUser?.fullName || 'Employee',
      date: today,
      timeIn: timeNow,
      status: lateMins > 0 ? `LATE (${lateMins} mins)` : 'PRESENT',
      lateMinutes: lateMins
    };

    await saveAttendanceRecord(newRecord);
    showToast(`Time In recorded at ${timeNow} for ${currentUser?.fullName}!`);
  };

  const myRecords = attendanceRecords.filter(r => r.employeeName === currentUser?.fullName);
  const filteredRecords = activeTab === 'MY_ATTENDANCE' ? myRecords : attendanceRecords;

  return (
    <div className="space-y-6 w-full pb-12">
      {toastMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-lg animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Staff Attendance & Shift Logs</h2>
          <p className="text-slate-500 text-sm mt-0.5">Real-time Supabase Database Attendance Log (9:00 AM Official Time-in Threshold).</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleTimeIn}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-5 py-3 rounded-xl text-xs font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-white" />
            <span>Clock In Today ({currentUser?.fullName})</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex gap-2">
        <button
          onClick={() => setActiveTab('MY_ATTENDANCE')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'MY_ATTENDANCE' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          My Shift Logs ({myRecords.length})
        </button>
        {isAdminOrOwnerOrHR && (
          <button
            onClick={() => setActiveTab('ALL_STAFF_ATTENDANCE')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'ALL_STAFF_ATTENDANCE' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Personnel Logs ({attendanceRecords.length})
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Employee Name</th>
                <th className="p-4 sm:p-5">Shift Date</th>
                <th className="p-4 sm:p-5">Time In</th>
                <th className="p-4 sm:p-5">Time Out</th>
                <th className="p-4 sm:p-5">Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400 text-xs">
                    No attendance records found for this view. Click &quot;Clock In Today&quot; to log shift start.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 sm:p-5 font-bold text-slate-800 flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                        {r.employeeName[0]}
                      </div>
                      <span>{r.employeeName}</span>
                    </td>
                    <td className="p-4 sm:p-5 font-mono text-slate-600">{r.date}</td>
                    <td className="p-4 sm:p-5 font-mono text-emerald-600 font-bold">{r.timeIn || 'Pending'}</td>
                    <td className="p-4 sm:p-5 font-mono text-slate-600">{r.timeOut || 'Working'}</td>
                    <td className="p-4 sm:p-5">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        r.status.includes('LATE') ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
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
    </div>
  );
};
