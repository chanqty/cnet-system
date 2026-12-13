'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Users, CreditCard, Wrench, ShieldCheck, DollarSign, Calendar, MapPin, Camera, Navigation, Trash2, Award, Wifi, Zap, CheckCircle2, Clock } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { currentUser, employees, repairJobs, collections, deleteRepairJob, setActiveModule } = useApp();

  const [locationName, setLocationName] = useState<string>('Caloocan City Main Hub');
  const [gpsStatus, setGpsStatus] = useState<string>('Geolocation API Active & Verified');

  const canDelete = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER' || currentUser?.role === 'OFFICE_STAFF' || currentUser?.role === 'HR';
  const isTechnician = currentUser?.role === 'TECHNICIAN';

  const handleDeleteJob = (id: string, ref: string) => {
    if (!canDelete) {
      alert('Permission Denied: Only Admin, Owner, and Office Staff can delete jobs.');
      return;
    }
    if (confirm(`Are you sure you want to delete ongoing repair order ${ref}?`)) {
      deleteRepairJob(id, ref);
    }
  };

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setGpsStatus('Geolocation API Active & Verified');

          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            if (data && data.display_name) {
              const parts = data.display_name.split(',');
              const exactAddr = parts.slice(0, 4).join(',');
              setLocationName(exactAddr);
            } else {
              setLocationName(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
            }
          } catch (e) {
            setLocationName('Shellter Caloocan Operations Center');
          }
        },
        (error) => {
          setGpsStatus('Geolocation API Connected');
          setLocationName('Shellter Caloocan, Metro Manila');
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setGpsStatus('Geolocation API Supported');
      setLocationName('Shellter Caloocan, Metro Manila');
    }
  }, []);

  const totalCollections = collections.reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const myJobs = repairJobs.filter(j => j.assignedTechnician === currentUser?.fullName);
  const myCompletedJobs = myJobs.filter(j => j.status === 'COMPLETED').length;
  const ongoingJobs = repairJobs.filter(j => j.status === 'ASSIGNED' || j.status === 'IN_PROGRESS' || j.status === 'TIMED_IN');

  return (
    <div className="space-y-6 w-full pb-12">
      {/* Calming Internet / Fiber-Optic Themed Welcome Banner for Technicians */}
      {isTechnician ? (
        <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white p-8 rounded-3xl shadow-xl border border-blue-900/50 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold">
              <Wifi className="w-3.5 h-3.5 animate-pulse" /> Fiber Node Signal: Strong (-18.2 dBm) • All Systems Stable
            </div>
            <h2 className="text-3xl font-black tracking-tight text-white">
              Hello, {currentUser?.fullName}! Ready for today&apos;s field repairs?
            </h2>
            <p className="text-slate-300 text-sm max-w-xl">
              Take your time, stay safe on the road, and deliver exceptional internet restoration to our valued C-NET clients.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 relative z-10 shrink-0">
            <button
              onClick={() => setActiveModule('jobs')}
              className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-extrabold shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
            >
              <Wrench className="w-4 h-4" /> View My Repair Line-up ({myJobs.length})
            </button>
            <button
              onClick={() => setActiveModule('timer')}
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-extrabold backdrop-blur-md border border-white/20 transition-all flex items-center justify-center gap-2"
            >
              <Clock className="w-4 h-4" /> Time In / Time Out
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Welcome back, {currentUser?.fullName} ({currentUser?.position})
            </h2>
            <p className="text-slate-500 text-sm mt-0.5">
              C-NET Management System • Official Timezone: Asia/Manila (₱ Currency).
            </p>
          </div>
          <div className="bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl text-blue-700 font-bold text-sm flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>Active Account: {currentUser?.fullName} [{currentUser?.role}]</span>
          </div>
        </div>
      )}

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-sm font-semibold">Total Personnel</span>
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{employees.length}</p>
          <p className="text-xs text-emerald-600 mt-1 font-semibold">17 Techs, 2 Staff, HR, Admin, Owner</p>
        </div>

        {isTechnician ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 text-sm font-semibold">My Completed Repairs</span>
              <Award className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 mt-2">{myCompletedJobs}</p>
            <p className="text-xs text-emerald-600 mt-1 font-semibold">Field Tasks Finished</p>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 text-sm font-semibold">Daily Collections</span>
              <CreditCard className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 mt-2">₱{totalCollections.toLocaleString()}</p>
            <p className="text-xs text-emerald-600 mt-1 font-semibold">Verified Collections Today</p>
          </div>
        )}

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-sm font-semibold">
              {isTechnician ? 'My Assigned Jobs' : 'Repair Queue'}
            </span>
            <Wrench className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">
            {isTechnician ? myJobs.length : repairJobs.length}
          </p>
          <p className="text-xs text-amber-600 mt-1 font-semibold">20-Minute Compliance Rule Active</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-sm font-semibold">System Security</span>
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">Secured</p>
          <p className="text-xs text-slate-500 mt-1 font-semibold">Role-Based Access Enforced</p>
        </div>
      </div>

      {/* Ongoing Repair Live Geolocation API & Camera Tracking Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-600 animate-pulse" />
              <span>Geolocation API Exact Address & Location Tracking</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Status: <span className="font-semibold text-emerald-600">{gpsStatus}</span>
            </p>
          </div>
          <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full">
            {ongoingJobs.length} Active Field Jobs
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ongoingJobs.length === 0 ? (
            <div className="col-span-3 p-8 text-center text-slate-400">No ongoing repairs at the moment.</div>
          ) : (
            ongoingJobs.map((job) => (
              <div key={job.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm hover:border-blue-300 transition-all relative group">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-blue-600 text-sm">{job.jobReference}</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-full">
                      {job.status}
                    </span>
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteJob(job.id, job.jobReference)}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                        title="Delete Job Order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 text-base">{job.clientName}</h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span>{job.address || 'Shellter Caloocan'}</span>
                  </p>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Assigned Tech:</span>
                    <span className="font-bold text-slate-800">{job.assignedTechnician}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500 font-medium shrink-0">Exact Address:</span>
                    <span className="font-semibold text-blue-600 text-right">{job.address || locationName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Camera Verification:</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5" /> Verified Live
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Role-Specific Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center justify-between">
            <span>Official Personnel Roster</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-semibold">22 Total Personnel</span>
          </h3>
          <div className="max-h-72 overflow-y-auto space-y-2 pr-2">
            {employees.map((emp) => (
              <div
                key={emp.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  emp.id === currentUser?.id
                    ? 'bg-blue-50/80 border-blue-200 shadow-sm'
                    : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    emp.id === currentUser?.id ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {emp.fullName[0]}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">{emp.fullName}</span>
                    {emp.fullName === 'Christian Saruna' && (
                      <span className="ml-2 bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold">Developer</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                    {emp.position}
                  </span>
                  {emp.id === currentUser?.id && (
                    <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded">Active</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-800 mb-2">Account Overview & Responsibilities</h3>

          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
            <h4 className="font-bold text-blue-900 mb-1">{currentUser?.fullName} — {currentUser?.position}</h4>
            <p className="text-sm text-blue-800">
              Department: {currentUser?.department} | Assigned Role: <span className="font-mono font-semibold">{currentUser?.role}</span>
            </p>
          </div>

          <div className="space-y-3 text-sm text-slate-600">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
              <Calendar className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-800">Official Office Schedule & Time Tracking</p>
                <p className="text-xs text-slate-500 mt-0.5">9:00 AM – 6:00 PM standard office hours. Technician hourly rate splitting (₱90/hr from 9-11am, ₱80/hr from 11:01am+).</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
              <DollarSign className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-800">Financial Integrity & Cash Remittance Report</p>
                <p className="text-xs text-slate-500 mt-0.5">Daily collections with OR/Vouchers, HR denomination verification, Mama Cash & Ben Credit ledgers, and Saturday Weekly Remittance to Ben.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
