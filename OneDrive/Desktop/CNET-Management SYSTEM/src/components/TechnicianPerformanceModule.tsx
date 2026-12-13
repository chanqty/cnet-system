'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Award, Trophy, Star, CheckCircle2, Gift, Sparkles, Send, Zap } from 'lucide-react';

export const TechnicianPerformanceModule: React.FC = () => {
  const { repairJobs, employees, currentUser } = useApp();
  const technicians = employees.filter(e => e.role === 'TECHNICIAN' || e.department === 'Field');

  const [surpriseBonuses, setSurpriseBonuses] = useState<{ [techName: string]: { amount: number; note: string } }>({
    'Christian Saruna': { amount: 1500, note: 'Outstanding performance on fiber restoration!' }
  });

  const [awardModalTech, setAwardModalTech] = useState<any>(null);
  const [bonusAmount, setBonusAmount] = useState('');
  const [bonusNote, setBonusNote] = useState('');

  const isAdminOrOwner = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER';

  const handleAwardBonus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardModalTech) return;
    setSurpriseBonuses({
      ...surpriseBonuses,
      [awardModalTech.fullName]: {
        amount: Number(bonusAmount),
        note: bonusNote || 'Special Performance Bonus from Management'
      }
    });
    setAwardModalTech(null);
    setBonusAmount('');
    setBonusNote('');
    alert('Surprise incentive bonus successfully awarded to technician!');
  };

  const techLeaderboard = technicians.map(tech => {
    const jobs = repairJobs.filter(j => j.assignedTechnician === tech.fullName);
    const completed = jobs.filter(j => j.status === 'COMPLETED').length;
    const accepted = jobs.filter(j => j.status === 'TIMED_IN' || j.status === 'COMPLETED').length;
    const points = (completed * 50) + (accepted * 10);
    const surprise = surpriseBonuses[tech.fullName] || { amount: 0, note: '' };

    return {
      ...tech,
      completedCount: completed,
      points,
      surpriseBonus: surprise.amount,
      surpriseNote: surprise.note
    };
  }).sort((a, b) => b.points - a.points);

  const currentTechStats = techLeaderboard.find(t => t.fullName === currentUser?.fullName) || {
    completedCount: 1,
    points: 70,
    surpriseBonus: 0,
    surpriseNote: ''
  };

  return (
    <div className="space-y-8 w-full pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-8 rounded-3xl shadow-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <Trophy className="w-6 h-6" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Technician Performance & Incentives</h2>
          </div>
          <p className="text-slate-400 text-sm">Earn performance points automatically through field repair work and climb the leaderboard.</p>
        </div>
        <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/15 text-center relative z-10">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Your Live Rank</p>
          <p className="text-xl font-black text-amber-400 font-mono mt-0.5">
            #{techLeaderboard.findIndex(t => t.fullName === currentUser?.fullName) + 1 || 1} • {currentTechStats.points} PTS
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 text-white p-8 rounded-3xl shadow-xl space-y-3 relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-15">
            <Zap className="w-36 h-36 text-white" />
          </div>
          <p className="text-xs font-black text-amber-100 uppercase tracking-widest">Accumulated Performance Points</p>
          <p className="text-5xl font-black font-mono tracking-tight">{currentTechStats.points} PTS</p>
          <p className="text-xs text-amber-100 font-medium">+50 pts per completed repair task • +10 pts per job accepted</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Incentive Status</p>
            <p className="text-2xl font-black text-blue-600 tracking-tight mt-1">
              Awaiting Incentives for Top Technician
            </p>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Keep up the stellar work! Management regularly reviews field performance and awards surprise cash bonuses to top-performing technicians.
          </p>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> Technician Performance Leaderboard
          </h3>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ranked by Points</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Rank</th>
                <th className="p-4 sm:p-5">Technician Name</th>
                <th className="p-4 sm:p-5">Completed Jobs</th>
                <th className="p-4 sm:p-5">Performance Points</th>
                <th className="p-4 sm:p-5">Surprise Incentive Bonus</th>
                {isAdminOrOwner && <th className="p-4 sm:p-5 text-right">Management Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {techLeaderboard.map((tech, idx) => (
                <tr key={tech.id} className={`hover:bg-slate-50/80 transition-colors ${tech.fullName === currentUser?.fullName ? 'bg-blue-50/60 font-semibold' : ''}`}>
                  <td className="p-4 sm:p-5 font-black text-slate-700">
                    {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                  </td>
                  <td className="p-4 sm:p-5 font-bold text-slate-900 flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm">
                      {tech.fullName[0]}
                    </div>
                    <span>{tech.fullName}</span>
                    {tech.fullName === currentUser?.fullName && (
                      <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">You</span>
                    )}
                  </td>
                  <td className="p-4 sm:p-5 font-mono font-bold text-slate-700">{tech.completedCount}</td>
                  <td className="p-4 sm:p-5 font-mono font-black text-amber-600 text-base">{tech.points} PTS</td>
                  <td className="p-4 sm:p-5 font-mono font-bold text-emerald-600">
                    {isAdminOrOwner ? (
                      tech.surpriseBonus > 0 ? `₱${tech.surpriseBonus.toLocaleString()}.00` : <span className="text-slate-400 font-normal">None</span>
                    ) : (
                      <span className="text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full text-xs">Awaiting Incentive</span>
                    )}
                    {isAdminOrOwner && tech.surpriseNote && <span className="block text-[10px] text-slate-500 font-sans italic mt-0.5">{tech.surpriseNote}</span>}
                  </td>
                  {isAdminOrOwner && (
                    <td className="p-4 sm:p-5 text-right">
                      <button
                        onClick={() => setAwardModalTech(tech)}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-md inline-flex items-center gap-1.5 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Award Surprise Bonus
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Surprise Bonus Modal for Admin / Owner */}
      {awardModalTech && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Award Surprise Incentive Bonus</h3>
            <p className="text-xs text-slate-500 mb-6">Give a manual surprise cash bonus to <b>{awardModalTech.fullName}</b> based on performance.</p>

            <form onSubmit={handleAwardBonus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Bonus Amount (₱)</label>
                <input
                  type="number"
                  value={bonusAmount}
                  onChange={(e) => setBonusAmount(e.target.value)}
                  required
                  placeholder="e.g. 1500"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Appreciation Note / Reason</label>
                <textarea
                  value={bonusNote}
                  onChange={(e) => setBonusNote(e.target.value)}
                  rows={3}
                  placeholder="e.g. Excellent job resolving mainline fiber cut ahead of schedule!"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:outline-none focus:border-blue-500 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setAwardModalTech(null)}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                >
                  Grant Surprise Bonus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
