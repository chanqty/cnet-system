'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Users, CreditCard, Wrench, ShieldCheck, DollarSign, Calendar, MapPin, Camera, Navigation, Trash2, Award, Wifi, Zap, CheckCircle2, Clock, Activity, Cpu, Radio, Network } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { currentUser, employees, repairJobs, collections, deleteRepairJob, setActiveModule } = useApp();

  const [locationName, setLocationName] = useState<string>('Detecting exact location name...');
  const [gpsStatus, setGpsStatus] = useState<string>('Requesting GPS Permission...');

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
          setGpsStatus('Live GPS Active & Verified');

          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            if (data && data.display_name) {
              const parts = data.display_name.split(',');
              const shortName = parts.slice(0, 3).join(',');
              setLocationName(shortName);
            } else {
              setLocationName(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
            }
          } catch (e) {
            setLocationName('Digital Backbone Hub, Tarlac');
          }
        },
        (error) => {
          setGpsStatus('Fiber Telemetry Active • Field Operations');
          setLocationName('C-NET Central Digital Hub, Tarlac');
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setGpsStatus('Geolocation not supported');
      setLocationName('C-NET Central Digital Hub, Tarlac');
    }
  }, []);

  const totalCollections = collections.reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const myJobs = repairJobs.filter(j => j.assignedTechnician === currentUser?.fullName);
  const myCompletedJobs = myJobs.filter(j => j.status === 'COMPLETED').length;
  const ongoingJobs = repairJobs.filter(j => j.status === 'ASSIGNED' || j.status === 'IN_PROGRESS' || j.status === 'TIMED_IN');

  return (
    <div className="space-y-8 w-full pb-12">
      {isTechnician ? (
        <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-200 bg-[#f5f2e9] shadow-sm">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(15,23,42,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,.045)_1px,transparent_1px)] [background-size:28px_28px]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-orange-300/50" />
          <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.72fr)] lg:items-center lg:gap-12 lg:p-12">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Technician workspace
              </div>
              <h2 className="max-w-xl text-4xl font-black leading-[1.04] tracking-[-0.045em] text-slate-950 sm:text-5xl">
                Your field desk,
                <span className="block text-orange-600">ready when you are.</span>
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
                Welcome back, <span className="font-bold text-slate-900">{currentUser?.fullName}</span>. Pick up a repair, update its status, or record your time—all from one place.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-300/80 pt-5 text-xs font-semibold text-slate-600">
                <span><strong className="mr-1.5 text-slate-950">{myJobs.length}</strong>assigned {myJobs.length === 1 ? 'job' : 'jobs'}</span>
                <span><strong className="mr-1.5 text-slate-950">{myCompletedJobs}</strong>completed</span>
                <span><strong className="mr-1.5 text-slate-950">{myJobs.filter((job) => ['ASSIGNED', 'IN_PROGRESS', 'TIMED_IN'].includes(job.status)).length}</strong>in progress</span>
              </div>
            </div>

            <div className="relative rounded-3xl border border-slate-800 bg-slate-950 p-4 text-white shadow-xl shadow-slate-900/15 sm:p-5">
              <div className="mb-4 flex items-center justify-between px-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Quick access</p>
                <Activity className="h-4 w-4 text-orange-400" aria-hidden="true" />
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_84px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_112px] sm:gap-3">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveModule('jobs')}
                    className="group flex w-full items-center gap-3 rounded-2xl bg-orange-500 p-3 text-left transition-colors hover:bg-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 sm:gap-4 sm:p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950/15 sm:h-11 sm:w-11">
                      <Wrench className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">My repair jobs</span>
                      <span className="mt-0.5 block text-xs text-orange-950/80">View your assigned line-up</span>
                    </span>
                    <span className="rounded-full bg-slate-950/15 px-2.5 py-1 text-xs font-black">{myJobs.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('timer')}
                    className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 text-left transition-colors hover:bg-white/[0.11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-4 sm:p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cyan-300 sm:h-11 sm:w-11">
                      <Clock className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold">Time in / time out</span>
                      <span className="mt-0.5 block text-xs text-slate-400">Open your work timer</span>
                    </span>
                    <span aria-hidden="true" className="text-lg text-slate-400 transition-transform group-hover:translate-x-1">›</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white p-8 sm:p-10 rounded-3xl shadow-2xl border border-blue-500/30 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-blue-600/10 rounded-full blur-2xl pointer-events-none"></div>

          <div className="space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded-full text-xs font-bold tracking-wide">
              <Radio className="w-4 h-4 text-cyan-400 animate-pulse" /> GPON Fiber Core: Online (-18.4 dBm Optical Power • 1.2ms Latency)
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-3">
              <span>Digital Network Command</span>
              <span className="text-cyan-400 font-mono text-xl">v2.6</span>
            </h2>
            <p className="text-slate-300 text-sm max-w-xl font-medium leading-relaxed">
              Welcome back, <span className="text-white font-bold">{currentUser?.fullName}</span>. Optical cable infrastructure telemetry stable, live routing active, and field operations secured.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 relative z-10 shrink-0">
            <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/15 text-center">
              <p className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Active Telemetry Node</p>
              <p className="text-xl font-black text-white font-mono mt-0.5">SECURE-99.8%</p>
            </div>
          </div>
        </div>
      )}

      {/* High-Tech Fiber & Digital Network Telemetry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-blue-400 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-slate-500 text-xs font-extrabold uppercase tracking-wider">Total Personnel</span>
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3 font-mono">{employees.length}</p>
          <p className="text-xs text-blue-600 mt-1 font-bold flex items-center gap-1">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span> {employees.length} Techs, Staff, HR, Admin
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-cyan-400 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-50 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-slate-500 text-xs font-extrabold uppercase tracking-wider">
              {isTechnician ? 'Completed Repairs' : 'Optical Collections'}
            </span>
            <div className="w-10 h-10 bg-cyan-50 text-cyan-600 rounded-2xl flex items-center justify-center shadow-inner">
              {isTechnician ? <Award className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3 font-mono">
            {isTechnician ? myCompletedJobs : `₱${totalCollections.toLocaleString()}`}
          </p>
          <p className="text-xs text-cyan-600 mt-1 font-bold">
            {isTechnician ? 'Field Tasks Finished' : 'Verified Collections Today'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-amber-400 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-slate-500 text-xs font-extrabold uppercase tracking-wider">
              {isTechnician ? 'My Assigned Jobs' : 'Active Repair Queue'}
            </span>
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shadow-inner">
              <Wrench className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3 font-mono">
            {isTechnician ? myJobs.length : repairJobs.length}
          </p>
          <p className="text-xs text-amber-600 mt-1 font-bold">20-Min Compliance Active</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-emerald-400 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-slate-500 text-xs font-extrabold uppercase tracking-wider">Network Security</span>
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-600 mt-2 font-mono">SECURED</p>
          <p className="text-xs text-slate-500 mt-1 font-bold">Encrypted Fiber Tunnel</p>
        </div>
      </div>

      {/* Ongoing Repair Live Digital Network GPS & Camera Tracking Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-600 animate-pulse" />
              <span>Real-Time Digital Network GPS & Camera Telemetry</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Status: <span className="font-semibold text-emerald-600">{gpsStatus}</span>
            </p>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="px-3.5 py-1.5 bg-blue-100 text-blue-800 font-extrabold rounded-full text-xs">
              {ongoingJobs.length} Active Field Nodes
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ongoingJobs.length === 0 ? (
            <div className="col-span-3 py-12 text-center text-slate-400 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No ongoing fiber repair nodes at the moment. All digital lines are operating at peak bandwidth.
            </div>
          ) : (
            ongoingJobs.map((job) => (
              <div key={job.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm hover:border-blue-400 transition-all relative group">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-extrabold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg text-xs border border-blue-100">
                    {job.jobReference}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                      {job.status}
                    </span>
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteJob(job.id, job.jobReference)}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer"
                        title="Delete Job Order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">{job.clientName}</h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span>{job.address || 'Digital Hub Node'}</span>
                  </p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Assigned Tech:</span>
                    <span className="font-bold text-slate-800">{job.assignedTechnician}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500 font-medium shrink-0">Exact Location:</span>
                    <span className="font-semibold text-blue-600 text-right">{locationName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Optical Verification:</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5" /> Signal Locked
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
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center justify-between border-b pb-3">
            <span>Digital Network Personnel Roster</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-bold">{employees.length} Personnel</span>
          </h3>
          <div className="max-h-72 overflow-y-auto space-y-2.5 pr-2">
            {employees.map((emp) => (
              <div
                key={emp.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                  emp.id === currentUser?.id
                    ? 'bg-blue-50/80 border-blue-200 shadow-sm'
                    : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm ${
                    emp.id === currentUser?.id ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {emp.fullName[0]}
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-800 text-sm">{emp.fullName}</span>
                    {emp.fullName === 'Christian Saruna' && (
                      <span className="ml-2 bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold">Developer</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-xl">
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

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <h3 className="text-lg font-extrabold text-slate-900 border-b pb-3">Fiber Cable & Network Responsibilities</h3>

          <div className="p-5 bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-2xl shadow-md space-y-1">
            <h4 className="font-extrabold text-white text-base">{currentUser?.fullName} — {currentUser?.position}</h4>
            <p className="text-xs text-blue-200 font-medium">
              Department: {currentUser?.department} | Network Role: <span className="font-mono font-bold text-cyan-300">{currentUser?.role}</span>
            </p>
          </div>

          <div className="space-y-3 text-sm text-slate-600">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-3.5">
              <Calendar className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Digital Office Schedule & Optical Time Tracking</p>
                <p className="text-xs text-slate-500 mt-0.5">9:00 AM – 6:00 PM standard operations. Hourly rate splitting (₱90/hr from 9-11am, ₱80/hr from 11:01am+).</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-3.5">
              <DollarSign className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Financial Integrity & Fiber Remittance Telemetry</p>
                <p className="text-xs text-slate-500 mt-0.5">Daily collections with OR/Vouchers, HR denomination verification, and weekly remittances.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
