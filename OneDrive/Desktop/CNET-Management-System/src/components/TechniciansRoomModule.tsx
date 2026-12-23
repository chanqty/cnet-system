'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { UserCheck, MapPin, Navigation, ShieldCheck, Wrench, Radio } from 'lucide-react';

export const TechniciansRoomModule: React.FC = () => {
  const { employees } = useApp();
  const technicians = employees.filter(e => e.role === 'TECHNICIAN' || e.department === 'Field');

  const [techStatuses, setTechStatuses] = useState<{ [name: string]: { status: string; lat: string; lng: string; battery: string } }>({
    'Christian Saruna': { status: 'ON_FIELD_ACTIVE', lat: '15.4802° N', lng: '120.5979° E', battery: '92%' },
    'Ranie Echaluce': { status: 'DISPATCHED', lat: '15.4855° N', lng: '120.6012° E', battery: '85%' },
    'Rolando Jr. P. Asuncion': { status: 'ONLINE', lat: '15.4789° N', lng: '120.5921° E', battery: '78%' },
    'Raffy G. Corpuz': { status: 'COMPLETED_JOB', lat: '15.4912° N', lng: '120.5890° E', battery: '95%' },
  });

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Technicians Operations Room & GPS Radar</h2>
          <p className="text-slate-500 text-sm mt-0.5">Real-time GPS tracking and live status monitoring for all 17 field technicians.</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-emerald-800 font-bold text-xs">
          <Radio className="w-4 h-4 animate-pulse text-emerald-600" />
          <span>GPS Radar Active • 17 Field Techs Linked</span>
        </div>
      </div>

      {/* Simulated Live GPS Map View */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-400" /> C-NET Tarlac Field GPS Radar
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Live coordinates and signal telemetry from field technician mobile app devices.</p>
          </div>
          <div className="flex gap-2 text-xs font-bold">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30">● Active Field</span>
            <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/30">● Dispatched</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
          {technicians.map((tech, idx) => {
            const telemetry = techStatuses[tech.fullName] || { status: 'ONLINE', lat: '15.4800° N', lng: '120.5900° E', battery: '90%' };
            return (
              <div key={tech.id} className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-2xl space-y-3 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-xl flex items-center justify-center font-bold text-sm shadow">
                      {tech.fullName[0]}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-sm">{tech.fullName}</h4>
                      <p className="text-[10px] text-blue-400 uppercase font-bold">{tech.position}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                    telemetry.status === 'ON_FIELD_ACTIVE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                    telemetry.status === 'DISPATCHED' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                    'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  }`}>
                    {telemetry.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700 text-xs font-mono text-slate-300">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">GPS Location</span>
                    <span>{telemetry.lat}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">Battery / Signal</span>
                    <span className="text-emerald-400 font-bold">{telemetry.battery}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
