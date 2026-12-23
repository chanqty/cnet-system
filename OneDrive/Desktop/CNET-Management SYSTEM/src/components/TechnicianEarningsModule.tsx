'use client';

import React, { useState } from 'react';
import { useApp, isSameTechName, isJobCompleted } from '@/context/AppContext';
import { DollarSign, Clock, Calendar } from 'lucide-react';

type CutoffPeriod = {
  key: string;
  start: Date;
  end: Date;
  label: string;
};

const dateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCutoffPeriods = (now: Date): CutoffPeriod[] => {
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const periods: CutoffPeriod[] = [];

  for (let monthOffset = 0; monthOffset < 24; monthOffset++) {
    const month = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - monthOffset, 1);
    const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const monthLabel = month.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

    periods.push({
      key: `${month.getFullYear()}-${month.getMonth() + 1}-1`,
      start: month,
      end: new Date(month.getFullYear(), month.getMonth(), 15),
      label: `${monthLabel} 1 – 15`
    });
    periods.push({
      key: `${month.getFullYear()}-${month.getMonth() + 1}-2`,
      start: new Date(month.getFullYear(), month.getMonth(), 16),
      end: monthEnd,
      label: `${monthLabel} 16 – ${monthEnd.getDate()}`
    });
  }

  return periods;
};

const getCompletionDate = (job: any): Date | null => {
  const timestamp = job.completedAt || job.timeOutDateObj;
  if (!timestamp) return null;
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const TechnicianEarningsModule: React.FC = () => {
  const { repairJobs, currentUser } = useApp();
  const now = new Date();
  const periods = getCutoffPeriods(now);
  const currentCutoffKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate() <= 15 ? 1 : 2}`;
  const [selectedCutoff, setSelectedCutoff] = useState(currentCutoffKey);

  const completedJobs = repairJobs.filter(
    job => isSameTechName(job.assignedTechnician, currentUser?.fullName) && isJobCompleted(job.status)
  );
  const selectedPeriod = periods.find(period => period.key === selectedCutoff);
  const undatedJobs = completedJobs.filter(job => !getCompletionDate(job));
  const techJobs = completedJobs.filter(job => {
    if (selectedCutoff === 'all') return true;
    if (selectedCutoff === 'undated') return !getCompletionDate(job);
    const completedAt = getCompletionDate(job);
    return Boolean(
      selectedPeriod &&
      completedAt &&
      dateKey(completedAt) >= dateKey(selectedPeriod.start) &&
      dateKey(completedAt) <= dateKey(selectedPeriod.end)
    );
  });
  const totalRepairEarnings = techJobs.reduce((total, job) => {
    const savedEarnings = Number(job.jobEarnings);
    return total + (Number.isFinite(savedEarnings) ? savedEarnings : 0);
  }, 0);
  const cutoffLabel = selectedCutoff === 'all'
    ? 'All history'
    : selectedCutoff === 'undated'
      ? 'Undated legacy records'
      : selectedPeriod
        ? `Cutoff: ${selectedPeriod.label}`
        : 'No cutoff period available';

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Commission & Hourly Earnings</h2>
          <p className="text-slate-500 text-sm mt-0.5">Technicians are paid strictly on commission and hourly repair rates (No base salary).</p>
        </div>
        <label className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-emerald-800 font-bold text-xs flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600" />
          <span>{cutoffLabel}</span>
          <select
            aria-label="Earnings cutoff period"
            className="bg-white border border-emerald-200 rounded-lg px-2 py-1 text-slate-700"
            value={selectedCutoff}
            onChange={event => setSelectedCutoff(event.target.value)}
          >
            <option value="all">All history</option>
            {undatedJobs.length > 0 && <option value="undated">Undated legacy records</option>}
            {periods.map(period => (
              <option key={period.key} value={period.key}>{period.label}</option>
            ))}
          </select>
        </label>
      </div>

      {undatedJobs.length > 0 && (
        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          {undatedJobs.length} completed job(s) have no saved completion timestamp. They remain available under Undated legacy records or All history.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-8 rounded-3xl shadow-xl space-y-2">
          <p className="text-xs font-bold text-blue-200 uppercase tracking-wider">Total Computed Repair Earnings</p>
          <p className="text-4xl font-black font-mono">₱{totalRepairEarnings.toFixed(2)}</p>
          <p className="text-xs text-blue-100 font-medium">Saved repair earnings for {cutoffLabel}</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Repair Jobs</p>
          <p className="text-4xl font-black text-slate-900 font-mono">{techJobs.length}</p>
          <p className="text-xs text-slate-500 font-medium">Completed jobs in this period</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
        <h3 className="text-lg font-extrabold text-slate-900 border-b pb-3">Completed Jobs Ledger & Hourly Payout</h3>

        <div className="divide-y divide-slate-100">
          {techJobs.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No completed repair jobs recorded for {cutoffLabel}.</p>
          ) : (
            techJobs.map(job => {
              const earnings = Number(job.jobEarnings);
              const safeEarnings = Number.isFinite(earnings) ? earnings : 0;
              const hourlyRate = Number(job.hourlyRate);
              const duration = Number(job.durationMinutes) || 0;
              const hours = Math.floor(duration / 60);
              const minutes = duration % 60;
              const durationText = hours > 0 ? `${hours} hr ${minutes} min` : `${minutes} min`;
              const completedAt = getCompletionDate(job);
              const completionText = completedAt
                ? completedAt.toLocaleString()
                : 'Completion timestamp not recorded';

              return (
                <div key={job.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="font-mono font-bold text-blue-600 text-xs">{job.jobReference}</span>
                    <h4 className="font-extrabold text-slate-800 text-sm mt-0.5">{job.clientName}</h4>
                    <p className="text-xs text-slate-500"><b>Repair Done:</b> {job.repairNotes || 'Completed'}</p>
                    <p className="text-[10px] font-mono text-slate-500 mt-1">
                      Job ID: {job.id} | Technician: {job.assignedTechnician}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 mt-1">
                      In: {job.timeIn || 'Not recorded'} | Out: {job.timeOut || 'Not recorded'} | {durationText}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Status: {job.status} | Rate: {hourlyRate > 0 ? `₱${hourlyRate.toFixed(2)}/hr` : 'Not recorded'} | Completed: {completionText}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-black text-emerald-600 font-mono">₱{safeEarnings.toFixed(2)}</span>
                    <span className="block text-[10px] text-slate-400">Saved repair payout</span>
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
              <Calendar className="w-4 h-4 text-indigo-600" /> Afternoon Rate (11:01 AM onwards)
            </div>
            <p className="text-xs text-slate-600">Rate: <span className="font-bold text-slate-900">₱80.00 / hour</span> (₱1.33 per minute)</p>
          </div>
        </div>
      </div>
    </div>
  );
};
