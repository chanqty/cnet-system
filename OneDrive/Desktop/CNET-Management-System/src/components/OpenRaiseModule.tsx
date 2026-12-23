'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Trophy, Award, Zap, CheckCircle2, ShieldCheck, Plus, HandMetal, AlertCircle, Sparkles, Trash2, Wifi, Activity, Users, History, Phone } from 'lucide-react';

export const OpenRaiseModule: React.FC = () => {
  const { openRaiseJobs, grabOpenRaiseJob, publishOpenRaiseJob, deleteOpenRaiseJob, participationTransactions, currentUser, employees } = useApp();
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState('');
  const [maxSlots, setMaxSlots] = useState('4');
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const pendingJobReference = useRef<string | null>(null);

  const [incentiveBonuses, setIncentiveBonuses] = useState<{ [techName: string]: { amount: number; note: string } }>({});
  const [awardModalTech, setAwardModalTech] = useState<any>(null);
  const [bonusAmount, setBonusAmount] = useState('');
  const [bonusNote, setBonusNote] = useState('');

  const isAdminOrOwnerOrHROrStaff = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER' || currentUser?.role === 'HR' || currentUser?.role === 'OFFICE_STAFF';
  const isTechnician = currentUser?.role === 'TECHNICIAN';

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 5000);
  };

  const handleGrabJob = async (jobId: string) => {
    await grabOpenRaiseJob(jobId);
    showToast(`Successfully grabbed Open Raise slot! +5 Participation Points credited.`);
  };

  const handleDeleteJobClick = async (jobId: string, ref: string) => {
    if (!isAdminOrOwnerOrHROrStaff) {
      alert('Permission denied.');
      return;
    }
    if (confirm(`Are you sure you want to delete Open Raise job ${ref}?`)) {
      await deleteOpenRaiseJob(jobId);
      showToast(`Open Raise job ${ref} successfully deleted.`);
    }
  };

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    setErrorMsg('');
    const newJob = {
      id: `or-${Date.now()}`,
      jobReference: pendingJobReference.current || `OPEN-RAISE-${Math.floor(100 + Math.random() * 900)}`,
      clientName,
      clientPhone: clientPhone.trim() || '+639123456789',
      address,
      problemDetails: problem,
      priority: 'HIGH',
      status: 'AVAILABLE',
      maxSlots: Number(maxSlots) || 1,
      claims: []
    };
    pendingJobReference.current = newJob.jobReference;
    try {
      const result = await publishOpenRaiseJob(newJob);
      pendingJobReference.current = null;
      setShowPublishModal(false);
      setClientName('');
      setClientPhone('');
      setAddress('');
      setProblem('');
      setMaxSlots('4');
      showToast(result.warning
        ? `Job saved. ${result.warning}`
        : `Job saved. Push service accepted ${result.pushAccepted} request(s); ${result.pushFailed || 0} failed for ${result.eligibleTechnicians || 0} eligible technician(s).`);
    } catch (error) {
      if (error instanceof Error && error.message.includes('already exists')) pendingJobReference.current = null;
      setErrorMsg(error instanceof Error ? error.message : 'Unable to publish the Open Raise job.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleAwardBonus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardModalTech) return;
    setIncentiveBonuses({
      ...incentiveBonuses,
      [awardModalTech.fullName]: {
        amount: Number(bonusAmount),
        note: bonusNote || 'Special Performance Incentive from Management'
      }
    });
    setAwardModalTech(null);
    setBonusAmount('');
    setBonusNote('');
    showToast('Incentive bonus successfully awarded to technician!');
  };

  const technicians = employees.filter(e => e.role === 'TECHNICIAN' || e.department === 'Field');
  const leaderboard = technicians.map(tech => {
    const techTxs = participationTransactions.filter(t => t.techName === tech.fullName);
    const totalPoints = techTxs.reduce((acc, t) => acc + Number(t.points || 0), 0);
    const grabbedCount = techTxs.filter(t => t.type === 'GRAB_OPEN_RAISE').length;
    const completedCount = techTxs.filter(t => t.type === 'COMPLETE_OPEN_RAISE').length;
    const incentive = incentiveBonuses[tech.fullName] || { amount: 0, note: '' };

    return {
      ...tech,
      grabbedCount,
      completedCount,
      totalPoints: Math.max(0, totalPoints),
      incentiveAmount: incentive.amount,
      incentiveNote: incentive.note
    };
  }).sort((a, b) => b.totalPoints - a.totalPoints);

  const availableOpenRaise = openRaiseJobs.filter(j => j.status === 'AVAILABLE');
  const claimedOrHistoryJobs = openRaiseJobs.filter(j => (j.claims && j.claims.length > 0) || j.status === 'FULLY_CLAIMED');

  useEffect(() => {
    const jobId = new URLSearchParams(window.location.search).get('openRaiseJob');
    if (!jobId) return;
    document.getElementById(`open-raise-job-${jobId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [openRaiseJobs]);

  return (
    <div className="space-y-8 w-full pb-12">
      {toastMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-lg animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
      {errorMsg && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">{errorMsg}</div>}

      {/* Fiber-Optic Themed Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white p-8 rounded-3xl shadow-xl border border-blue-900/50 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold">
            <Wifi className="w-3.5 h-3.5 animate-pulse" /> Fiber-Optic Open Raise Grid • Realtime Device Sync Active
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Open Raise & Participation Point System</h2>
          <p className="text-slate-300 text-sm max-w-xl">Publish unassigned repair tasks with client mobile numbers for automated SMSAPI PH dispatch upon completion.</p>
        </div>
        {isAdminOrOwnerOrHROrStaff && (
          <div className="relative z-10 shrink-0">
            <button
              onClick={() => setShowPublishModal(true)}
              style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
              className="px-6 py-3.5 rounded-2xl text-xs font-extrabold shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>+ Publish Open Raise Job</span>
            </button>
          </div>
        )}
      </div>

      {/* Available Open Raise Jobs Pool */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <HandMetal className="w-5 h-5 text-amber-500" /> Available Open Raise Repair Pool
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Technicians grab slots until maximum installer quota is reached.</p>
          </div>
          <span className="px-3 py-1 bg-amber-100 text-amber-800 font-bold rounded-full text-xs flex items-center gap-1.5 shrink-0">
            <Activity className="w-3.5 h-3.5 text-amber-600 animate-pulse" /> {availableOpenRaise.length} Jobs Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableOpenRaise.length === 0 ? (
            <div className="col-span-2 py-12 text-center text-slate-400 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No Open Raise jobs available right now. Admin, HR, or Office Staff can publish new unassigned repair requests above.
            </div>
          ) : (
            availableOpenRaise.map((job) => {
              const currentClaims: string[] = job.claims || [];
              const maxSlots = Number(job.maxSlots || 1);
              const isFull = currentClaims.length >= maxSlots;
              const alreadyClaimedByMe = currentClaims.includes(currentUser?.fullName || '');
              const mySlotIndex = currentClaims.indexOf(currentUser?.fullName || '');

              return (
                <div id={`open-raise-job-${job.id}`} key={job.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 hover:border-blue-400 transition-all relative group scroll-mt-24">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-extrabold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg text-xs border border-blue-100">
                      {job.jobReference}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Slots: {currentClaims.length} / {maxSlots}
                      </span>
                      {isAdminOrOwnerOrHROrStaff && (
                        <button
                          onClick={() => handleDeleteJobClick(job.id, job.jobReference)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer"
                          title="Delete Open Raise Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">{job.clientName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1 font-mono">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" /> <span>{job.clientPhone || job.client_phone || 'No phone provided'}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{job.address}</p>
                    <p className="text-xs text-slate-700 bg-white p-3.5 rounded-xl border border-slate-200 mt-3 font-medium">
                      <b>Issue:</b> {job.problemDetails}
                    </p>
                  </div>

                  {isTechnician && (
                    <button
                      onClick={() => handleGrabJob(job.id)}
                      disabled={isFull || alreadyClaimedByMe}
                      style={{
                        backgroundColor: alreadyClaimedByMe ? '#10b981' : isFull ? '#94a3b8' : '#f59e0b',
                        color: '#ffffff'
                      }}
                      className={`w-full py-3.5 rounded-2xl text-xs font-extrabold shadow-lg transition-all flex items-center justify-center gap-2 ${
                        isFull || alreadyClaimedByMe ? 'cursor-not-allowed opacity-90' : 'hover:bg-amber-600 shadow-amber-500/20 cursor-pointer'
                      }`}
                    >
                      <Zap className="w-4 h-4 text-white" />
                      <span>
                        {alreadyClaimedByMe
                          ? `✓ CLAIMED (Slot ${mySlotIndex + 1}/${maxSlots})`
                          : isFull
                          ? 'QUOTA FILLED (MAX INSTALLERS REACHED)'
                          : 'GRAB JOB NOW (+5 Points)'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Open Raise Claim History & Audit Log */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Open Raise Claim History & Technician Assignments</span>
          </h3>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider bg-white px-3 py-1 rounded-full border border-slate-200 shrink-0">
            Audit Log
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Job Reference</th>
                <th className="p-4 sm:p-5">Client Name & Phone</th>
                <th className="p-4 sm:p-5">Address</th>
                <th className="p-4 sm:p-5">Claimed By Installers (Technicians)</th>
                <th className="p-4 sm:p-5">Status / Quota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {claimedOrHistoryJobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400 text-xs">
                    No Open Raise claim history recorded yet. When technicians grab available jobs, their assignments will be logged here.
                  </td>
                </tr>
              ) : (
                claimedOrHistoryJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">{job.jobReference}</td>
                    <td className="p-4 sm:p-5">
                      <span className="font-semibold text-slate-800 block">{job.clientName}</span>
                      <span className="text-xs font-mono text-emerald-600">{job.clientPhone || job.client_phone || 'No phone'}</span>
                    </td>
                    <td className="p-4 sm:p-5 text-slate-600 text-xs">{job.address}</td>
                    <td className="p-4 sm:p-5">
                      <div className="flex flex-wrap gap-1.5">
                        {(job.claims || []).map((techName: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg text-xs font-extrabold inline-flex items-center gap-1">
                            👷‍♂️ {techName}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 sm:p-5">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        job.status === 'FULLY_CLAIMED' ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {job.status === 'FULLY_CLAIMED' ? 'Fully Claimed' : 'Active (Slots Open)'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly Participation Leaderboard */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
            <span>Monthly Leaderboard & Incentive Status</span>
          </h3>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider bg-white px-3 py-1 rounded-full border border-slate-200 shrink-0">
            Ranked by Points
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Rank</th>
                <th className="p-4 sm:p-5">Technician Name</th>
                <th className="p-4 sm:p-5">Grabbed</th>
                <th className="p-4 sm:p-5">Completed</th>
                <th className="p-4 sm:p-5">Total Points</th>
                <th className="p-4 sm:p-5">Incentive Status</th>
                {isAdminOrOwnerOrHROrStaff && <th className="p-4 sm:p-5 text-right">Management Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {leaderboard.map((tech, idx) => (
                <tr key={tech.id} className={`hover:bg-slate-50/80 transition-colors ${tech.fullName === currentUser?.fullName ? 'bg-blue-50/60 font-semibold' : ''}`}>
                  <td className="p-4 sm:p-5 font-black text-slate-700">
                    {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                  </td>
                  <td className="p-4 sm:p-5 font-bold text-slate-900 flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
                      {tech.fullName[0]}
                    </div>
                    <span>{tech.fullName}</span>
                    {tech.fullName === currentUser?.fullName && (
                      <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">You</span>
                    )}
                  </td>
                  <td className="p-4 sm:p-5 font-mono font-bold text-slate-700">{tech.grabbedCount}</td>
                  <td className="p-4 sm:p-5 font-mono font-bold text-slate-700">{tech.completedCount}</td>
                  <td className="p-4 sm:p-5 font-mono font-black text-amber-600 text-base">{tech.totalPoints} PTS</td>
                  <td className="p-4 sm:p-5 font-mono font-bold text-emerald-600">
                    {tech.incentiveAmount > 0 ? (
                      <div>
                        <span className="text-emerald-700">₱{tech.incentiveAmount.toLocaleString()}.00</span>
                        <span className="block text-[10px] text-slate-500 font-sans italic">{tech.incentiveNote}</span>
                      </div>
                    ) : (
                      <span className="text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full text-xs whitespace-nowrap">Awaiting Incentive</span>
                    )}
                  </td>
                  {isAdminOrOwnerOrHROrStaff && (
                    <td className="p-4 sm:p-5 text-right">
                      <button
                        onClick={() => setAwardModalTech(tech)}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-md inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Award Incentive
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Incentive Bonus Modal */}
      {awardModalTech && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Award Incentive Bonus</h3>
            <p className="text-xs text-slate-500 mb-6">Give a manual incentive cash bonus to <b>{awardModalTech.fullName}</b> based on performance.</p>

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
                  placeholder="e.g. Outstanding performance on Open Raise repair completion!"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:outline-none focus:border-blue-500 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setAwardModalTech(null)}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all cursor-pointer"
                >
                  Grant Incentive Bonus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Publish Open Raise Job Modal with Client Phone & Max Slots */}
      {showPublishModal && isAdminOrOwnerOrHROrStaff && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Publish Open Raise Job</h3>
            <p className="text-xs text-slate-500 mb-6">Create an unassigned repair task with client mobile number and max installer quota.</p>

            <form onSubmit={handlePublishSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Client Name</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                  placeholder="Client full name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Client Mobile Number (SMS)</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    required
                    placeholder="e.g. 09123456789"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Address / Location</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  placeholder="e.g. Brgy. San Jose, Tarlac City"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Maximum Installer Quota (Slots)</label>
                <input
                  type="number"
                  value={maxSlots}
                  onChange={(e) => setMaxSlots(e.target.value)}
                  required
                  min="1"
                  max="20"
                  placeholder="e.g. 4"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Problem Details</label>
                <textarea
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  required
                  rows={3}
                  placeholder="e.g. Fiber optic cable cut, no LOS..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:outline-none focus:border-blue-500 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPublishing}
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isPublishing ? 'Saving job…' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
