'use client';

import React, { useState } from 'react';
import { useApp, computeStrictShiftEarnings } from '@/context/AppContext';
import { Wrench, Plus, User, AlertCircle, FileText, CheckCircle2, Trash2, Check, Clock, Play } from 'lucide-react';

export const OperationsModule: React.FC = () => {
  const { repairJobs, addRepairJob, deleteRepairJob, updateJobStatus, employees, currentUser } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [clientName, setClientName] = useState('');
  const [problem, setProblem] = useState('');
  const [priority, setPriority] = useState('NORMAL');

  // Repair Completion Modal State
  const [showRepairModal, setShowRepairModal] = useState(false);
  const [selectedJobForRepair, setSelectedJobForRepair] = useState<any>(null);
  const [repairNotes, setRepairNotes] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [toastIsError, setToastIsError] = useState(false);
  const [isSubmittingRepair, setIsSubmittingRepair] = useState(false);

  const technicians = employees.filter(e => e.role === 'TECHNICIAN');
  const [assignedTech, setAssignedTech] = useState(technicians[0]?.fullName || 'Christian Saruna');

  const isAdminOrStaff = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER' || currentUser?.role === 'OFFICE_STAFF' || currentUser?.role === 'HR';
  const isTechnician = currentUser?.role === 'TECHNICIAN';

  const showToast = (msg: string) => {
    setToastIsError(false);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4500);
  };

  const handleDelete = (id: string, ref: string) => {
    if (!isAdminOrStaff) {
      showToast('Permission Denied: Only Admin, Owner, and Office Staff can delete repair jobs.');
      return;
    }
    if (confirm(`Are you sure you want to delete repair job ${ref}?`)) {
      deleteRepairJob(id, ref);
      showToast(`Repair ticket ${ref} deleted.`);
    }
  };

  const handleAcceptJob = (id: string, ref: string) => {
    updateJobStatus(id, 'IN_PROGRESS');
    showToast(`Repair job ${ref} accepted! You can now Time In upon client arrival.`);
  };

  const handleTimeInJob = (job: any) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updateJobStatus(job.id, 'TIMED_IN', { timeIn: timeNow, timeInDateObj: new Date().toISOString() });
    showToast(`Timed In for job ${job.jobReference} at ${timeNow}. Field timer active.`);
  };

  const handleOpenTimeOutModal = (job: any) => {
    setSelectedJobForRepair(job);
    setRepairNotes('');
    setShowRepairModal(true);
  };

  const handleSubmitRepairReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobForRepair) return;

    if (isSubmittingRepair) return;
    const now = new Date();
    const timeOutNow = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const computed = computeStrictShiftEarnings(selectedJobForRepair.timeInDateObj || selectedJobForRepair.timeIn, now.toISOString());
    const hourlyRate = computed.minutes > 0
      ? Math.round((computed.earnings / computed.minutes) * 60 * 100) / 100
      : 0;

    setIsSubmittingRepair(true);
    try {
      await updateJobStatus(selectedJobForRepair.id, 'COMPLETED', {
        timeOut: timeOutNow,
        timeOutDateObj: now.toISOString(),
        completedAt: now.toISOString(),
        repairNotes,
        jobEarnings: computed.earnings,
        durationMinutes: computed.minutes,
        hourlyRate
      });

      setShowRepairModal(false);
      setSelectedJobForRepair(null);
      setRepairNotes('');
      showToast(`Repair report submitted! Computed earnings: ₱${computed.earnings.toFixed(2)} (${computed.minutes} mins). Job ${selectedJobForRepair.jobReference} marked as COMPLETED!`);
    } catch (error) {
      setToastIsError(true);
      setToastMsg(`Repair completion was not confirmed in Supabase: ${error instanceof Error ? error.message : 'Database write failed.'}`);
    } finally {
      setIsSubmittingRepair(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newJob = {
      id: Date.now().toString(),
      jobReference: `REP-2026-${Math.floor(100 + Math.random() * 900)}`,
      clientName,
      address: 'Brgy. Central, Tarlac',
      problemDetails: problem,
      priority,
      status: 'PENDING_ACCEPTANCE',
      assignedTechnician: assignedTech,
      createdAt: new Date().toISOString()
    };
    addRepairJob(newJob);
    setShowModal(false);
    setClientName('');
    setProblem('');
    setAssignedTech(technicians[0]?.fullName || 'Christian Saruna');
    showToast(`New repair ticket ${newJob.jobReference} created and assigned to ${assignedTech}!`);
  };

  const displayedJobs = isTechnician
    ? repairJobs.filter(j => j.assignedTechnician === currentUser?.fullName && j.status !== 'COMPLETED')
    : repairJobs;

  return (
    <div className="space-y-6 w-full">
      {/* Smooth Toast Notification Banner */}
      {toastMsg && (
        <div className={`p-4 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-lg transition-all duration-300 transform scale-100 ${toastIsError ? 'bg-red-50 border border-red-200 text-red-800' : 'bg-emerald-50 border border-emerald-200 text-emerald-800'}`}>
          <CheckCircle2 className={`w-5 h-5 shrink-0 ${toastIsError ? 'text-red-600' : 'text-emerald-600'}`} />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {isTechnician ? 'My Repair Line-up & Time In/Out Operations' : 'Operations & Repair Line-up'}
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {isTechnician
              ? 'Accept jobs, Time In upon client arrival, and Time Out with detailed repair descriptions.'
              : 'Manage client repair tickets, technician auto-rotation, and field completion logs.'}
          </p>
        </div>
        {isAdminOrStaff && (
          <button
            onClick={() => setShowModal(true)}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all cursor-pointer transform hover:-translate-y-0.5"
          >
            <Plus className="w-5 h-5 text-white" />
            <span>New Repair Request</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Job Reference</th>
                <th className="p-4 sm:p-5">Client Name</th>
                <th className="p-4 sm:p-5">Problem & Repair Notes</th>
                <th className="p-4 sm:p-5">Priority</th>
                <th className="p-4 sm:p-5">Assigned Tech</th>
                <th className="p-4 sm:p-5">Status & Timers</th>
                <th className="p-4 sm:p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {displayedJobs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    {isTechnician ? 'No active repair jobs currently assigned to you.' : 'No repair jobs in queue.'}
                  </td>
                </tr>
              ) : (
                displayedJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">{job.jobReference}</td>
                    <td className="p-4 sm:p-5 font-semibold text-slate-800">{job.clientName}</td>
                    <td className="p-4 sm:p-5 text-slate-600">
                      <p className="font-semibold text-slate-800">{job.problemDetails}</p>
                      {job.repairNotes && (
                        <p className="text-xs text-emerald-700 mt-1 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                          <b>Repair Done:</b> {job.repairNotes}
                        </p>
                      )}
                    </td>
                    <td className="p-4 sm:p-5">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                        job.priority === 'PRIORITY' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {job.priority}
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 font-semibold text-slate-800 flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                        {job.assignedTechnician ? job.assignedTechnician[0] : 'T'}
                      </div>
                      <span>{job.assignedTechnician || 'Unassigned'}</span>
                    </td>
                    <td className="p-4 sm:p-5">
                      <div className="space-y-1">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          job.status === 'PENDING_ACCEPTANCE' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                          job.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                          job.status === 'TIMED_IN' ? 'bg-purple-100 text-purple-800' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {job.status === 'PENDING_ACCEPTANCE' ? 'Pending Acceptance' :
                           job.status === 'IN_PROGRESS' ? 'Ready to Time In' :
                           job.status === 'TIMED_IN' ? 'Active (Timed In)' : 'Completed'}
                        </span>
                        {job.timeIn && (
                          <p className="text-[10px] font-mono text-slate-500">
                            In: {job.timeIn} {job.timeOut ? `| Out: ${job.timeOut}` : ''}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="p-4 sm:p-5 text-right flex items-center justify-end gap-2">
                      {isTechnician && job.status === 'PENDING_ACCEPTANCE' && job.assignedTechnician === currentUser?.fullName && (
                        <button
                          onClick={() => handleAcceptJob(job.id, job.jobReference)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Accept Job</span>
                        </button>
                      )}

                      {isTechnician && job.status === 'IN_PROGRESS' && job.assignedTechnician === currentUser?.fullName && (
                        <button
                          onClick={() => handleTimeInJob(job)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Time In</span>
                        </button>
                      )}

                      {isTechnician && job.status === 'TIMED_IN' && job.assignedTechnician === currentUser?.fullName && (
                        <button
                          onClick={() => handleOpenTimeOutModal(job)}
                          style={{ backgroundColor: '#9333ea', color: '#ffffff' }}
                          className="px-4 py-2 rounded-xl text-xs font-extrabold shadow-md shadow-purple-500/20 hover:bg-purple-700 hover:scale-102 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Clock className="w-3.5 h-3.5 text-white" />
                          <span>Time Out & Report</span>
                        </button>
                      )}

                      {isAdminOrStaff && (
                        <button
                          onClick={() => handleDelete(job.id, job.jobReference)}
                          className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors inline-flex items-center justify-center cursor-pointer"
                          title="Delete Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Repair Report & Time Out Modal */}
      {showRepairModal && selectedJobForRepair && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Time Out & Submit Repair Report</h3>
            <p className="text-xs text-slate-500 mb-6">Enter repair description before timing out for job <b>{selectedJobForRepair.jobReference}</b>.</p>

            <form onSubmit={handleSubmitRepairReport} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Repair Description / Work Done</label>
                <textarea
                  value={repairNotes}
                  onChange={(e) => setRepairNotes(e.target.value)}
                  required
                  rows={4}
                  placeholder="Describe repair done (e.g. Replaced fiber patch cord, reset modem config, changed WiFi password)..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:outline-none focus:border-blue-500 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setShowRepairModal(false)}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRepair}
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  {isSubmittingRepair ? 'Saving completion...' : 'Confirm Time Out & Complete'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showModal && isAdminOrStaff && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-slate-100 transform transition-all">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Encode New Repair Request</h3>
                <p className="text-xs text-slate-500 mt-0.5">Fill in client details and assign a field technician.</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Client Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    required
                    placeholder="Enter client full name"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Problem Details</label>
                <div className="relative">
                  <FileText className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <textarea
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    required
                    rows={3}
                    placeholder="Describe repair issue (e.g. No connection, Red LOS)..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                  ></textarea>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Priority Classification</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="NORMAL">Normal Priority</option>
                    <option value="PRIORITY">Priority (Mainline / Child Nap)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Assign Technician Job</label>
                  <select
                    value={assignedTech}
                    onChange={(e) => setAssignedTech(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    {technicians.map((t) => (
                      <option key={t.id} value={t.fullName}>
                        {t.fullName} {t.fullName === 'Christian Saruna' ? '(Developer)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all cursor-pointer"
                >
                  Save & Assign Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
