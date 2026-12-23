'use client';

import React from 'react';
import { useApp, computeStrictShiftEarnings, isSameTechName, isJobCompleted } from '@/context/AppContext';
import { DollarSign, Clock, CheckCircle2 } from 'lucide-react';

export const TechnicianEarningsModule: React.FC = () => {
  const { repairJobs, currentUser } = useApp();
  const techJobs = repairJobs.filter(j => isSameTechName(j.assignedTechnician, currentUser?.fullName) && isJobCompleted(j.status));

  const getStrictEarnings = (job: any) => {
    if (job.jobEarnings && Number(job.jobEarnings) > 0) {
      return Number(job.jobEarnings);
    }
    const computed = computeStrictShiftEarnings(job.timeInDateObj || job.timeIn, job.timeOut);
    return computed.earnings;
  };

  const getJobDurationText = (job: any) => {
    if (job.durationMinutes && Number(job.durationMinutes) > 0) {
      const totalMins = Number(job.durationMinutes);
      const hrs = Math.floor(totalMins / 60);
      const mins = totalMins % 60;
      return hrs > 0 ? `${hrs} hr ${mins} mins` : `${mins} min(s)`;
    }
    const computed = computeStrictShiftEarnings(job.timeInDateObj || job.timeIn, job.timeOut);
    const totalMins = computed.minutes;
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return hrs > 0 ? `${hrs} hr ${mins} mins` : `${mins} min(s)`;
  };

  const totalRepairEarnings = techJobs.reduce((acc, j) => {
    return acc + getStrictEarnings(j);
  }, 0);

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Commission & Hourly Earnings</h2>
          <p className="text-slate-500 text-sm mt-0.5">Technicians are paid strictly on commission and hourly repair rates (No base salary).</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-emerald-800 font-bold text-xs flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600" />
          <span>Cutoff: Dec 1 - Dec 15, 2026</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-8 rounded-3xl shadow-xl space-y-2">
          <p className="text-xs font-bold text-blue-200 uppercase tracking-wider">Total Computed Repair Earnings</p>
          <p className="text-4xl font-black font-mono">₱{totalRepairEarnings.toFixed(2)}</p>
          <p className="text-xs text-blue-100 font-medium">Strictly based on Time In / Time Out hourly rates</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Repair Jobs</p>
          <p className="text-4xl font-black text-slate-900 font-mono">{techJobs.length}</p>
          <p className="text-xs text-slate-500 font-medium">Total jobs timed in and reported</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
        <h3 className="text-lg font-extrabold text-slate-900 border-b pb-3">Completed Jobs Ledger & Hourly Payout</h3>

        <div className="divide-y divide-slate-100">
          {techJobs.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No completed repair jobs with time in/out records yet.</p>
          ) : (
            techJobs.map((job) => {
              const earnings = getStrictEarnings(job);
              const durationText = getJobDurationText(job);
              return (
                <div key={job.id} className="py-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-blue-600 text-xs">{job.jobReference}</span>
                    <h4 className="font-extrabold text-slate-800 text-sm mt-0.5">{job.clientName}</h4>
                    <p className="text-xs text-slate-500"><b>Repair Done:</b> {job.repairNotes || 'Completed'}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-1">
                      In: {job.timeIn} | Out: {job.timeOut || 'Completed'} | ⏱️ {durationText}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-black text-emerald-600 font-mono">₱{earnings.toFixed(2)}</span>
                    <span className="block text-[10px] text-slate-400">Strict Hourly Payout</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900">Official Hourly Rate & Shift Rules</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Clock className="w-4 h-4 text-blue-600" /> Morning Rate (8 AM - 11 AM)
            </div>
            <p className="text-xs text-slate-600">Rate: <span className="font-bold text-slate-900">₱90.00 / hour</span> (₱1.50 per minute)</p>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Clock className="w-4 h-4 text-indigo-600" /> Afternoon Rate (11:01 AM onwards)
            </div>
            <p className="text-xs text-slate-600">Rate: <span className="font-bold text-slate-900">₱80.00 / hour</span> (₱1.33 per minute)</p>
          </div>
        </div>
      </div>
    </div>
  );
};
