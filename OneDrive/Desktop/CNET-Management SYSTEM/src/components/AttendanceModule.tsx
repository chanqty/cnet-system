'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Calendar, Clock, CheckCircle2, User, Filter } from 'lucide-react';

export const AttendanceModule: React.FC = () => {
  const { currentUser, employees } = useApp();

  const [attendanceList, setAttendanceList] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_attendance_records');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }
    return [];
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [selectedStaffFilter, setSelectedStaffFilter] = useState('ALL');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cnet_attendance_records', JSON.stringify(attendanceList));
    }
  }, [attendanceList]);

  const activeEmployeeName = currentUser?.fullName || 'Sarah (Admin)';
  const isAdminOrOwnerOrHR = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER' || currentUser?.role === 'HR';
  const todayStr = new Date().toISOString().split('T')[0];
  const userTodayRecord = attendanceList.find(a => a.employeeName === activeEmployeeName && a.date === todayStr);

  const handleManualTimeIn = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (userTodayRecord) {
      setSuccessMsg(`${activeEmployeeName} has already recorded Time In for today.`);
      setTimeout(() => setSuccessMsg(''), 4000);
      return;
    }

    const newEntry = {
      id: Date.now().toString(),
      employeeName: activeEmployeeName,
      date: todayStr,
      timeIn: timeStr,
      timeOut: 'Pending',
      status: 'PRESENT',
      lateMinutes: 0
    };
    setAttendanceList([newEntry, ...attendanceList]);
    setSuccessMsg(`Successfully recorded Time In for ${activeEmployeeName} at ${timeStr}!`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleManualTimeOut = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (!userTodayRecord) {
      setSuccessMsg('You must record Time In before recording Time Out.');
      setTimeout(() => setSuccessMsg(''), 4000);
      return;
    }

    const updated = attendanceList.map(a => {
      if (a.id === userTodayRecord.id) {
        return { ...a, timeOut: timeStr };
      }
      return a;
    });

    setAttendanceList(updated);
    setSuccessMsg(`Successfully recorded Time Out for ${activeEmployeeName} at ${timeStr}!`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Filtered attendance list
  const displayedAttendance = isAdminOrOwnerOrHR
    ? (selectedStaffFilter === 'ALL' ? attendanceList : attendanceList.filter(a => a.employeeName === selectedStaffFilter))
    : attendanceList.filter(a => a.employeeName === activeEmployeeName);

  return (
    <div className="space-y-6 w-full pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {isAdminOrOwnerOrHR ? 'Master Attendance & Staff Records' : 'My Personal Attendance Record'}
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {isAdminOrOwnerOrHR
              ? 'Review attendance logs for all personnel or filter by specific staff.'
              : `Viewing personal attendance history for ${activeEmployeeName}. Office schedule: 9:00 AM – 6:00 PM.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleManualTimeIn}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-5 py-3 rounded-xl text-xs font-extrabold shadow-md hover:bg-blue-700 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-white" />
            <span>Record Time In</span>
          </button>
          <button
            onClick={handleManualTimeOut}
            className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-white" />
            <span>Record Time Out</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {isAdminOrOwnerOrHR && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-700 uppercase">Filter Staff:</span>
          <select
            value={selectedStaffFilter}
            onChange={(e) => setSelectedStaffFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Personnel (Master Log)</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.fullName}>{emp.fullName} ({emp.role})</option>
            ))}
          </select>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Staff Member</th>
                <th className="p-4 sm:p-5">Date</th>
                <th className="p-4 sm:p-5">Time In / Out</th>
                <th className="p-4 sm:p-5">Status</th>
                <th className="p-4 sm:p-5">Late / Undertime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {displayedAttendance.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-400">
                    No attendance records found. Record your Time In to start your attendance log.
                  </td>
                </tr>
              ) : (
                displayedAttendance.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 sm:p-5 font-semibold text-slate-800 flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                        {att.employeeName[0]}
                      </div>
                      <span>{att.employeeName}</span>
                    </td>
                    <td className="p-4 sm:p-5 font-mono text-slate-600">{att.date}</td>
                    <td className="p-4 sm:p-5 font-mono">
                      <span className="font-bold text-emerald-600">In: {att.timeIn}</span>
                      <span className="block text-xs font-bold text-slate-500">Out: {att.timeOut}</span>
                    </td>
                    <td className="p-4 sm:p-5">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                        att.status === 'LATE' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {att.status}
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-slate-600 font-medium">
                      {att.lateMinutes > 0 ? `${att.lateMinutes} mins late` : 'On Time'}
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
