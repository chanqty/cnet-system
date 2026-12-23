'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard, Wrench, Calendar, DollarSign, Users,
  FileText, ShieldCheck, CreditCard, Receipt, BarChart3, UserCheck, Lock, LogOut, Settings, ClipboardList, Zap, X, Bell, BellRing, Activity
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { currentUser, activeModule, setActiveModule, logout } = useApp();

  if (!currentUser) return null;

  const currentRole = currentUser.role;
  const isTechnician = currentRole === 'TECHNICIAN';

  const getModulesForRole = (role: string) => {
    switch (role) {
      case 'ADMIN':
      case 'OWNER':
        return [
          { id: 'dashboard', label: 'Management Dashboard', icon: LayoutDashboard },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'push-monitoring', label: 'Push Monitoring', icon: Activity },
          { id: 'push-settings', label: 'Push Device Settings', icon: BellRing },
          { id: 'profile', label: 'Profile & Settings', icon: Settings },
          { id: 'open-raise', label: 'Open Raise & Points', icon: Zap },
          { id: 'repair-logs', label: 'Field Repair Logs', icon: ClipboardList },
          { id: 'remittance-report', label: 'Remittance & Collection Report', icon: FileText },
          { id: 'technicians-room', label: 'Technicians Operations Room', icon: UserCheck },
          { id: 'employees', label: 'Employee & Staff Roles', icon: Users },
          { id: 'operations', label: 'Operations & Repair', icon: Wrench },
          { id: 'attendance', label: 'Attendance & HR', icon: Calendar },
          { id: 'payroll', label: 'Payroll Management', icon: DollarSign },
          { id: 'collections', label: 'Collections & Xendit', icon: CreditCard },
          { id: 'remittances', label: 'Cash Remittances', icon: Receipt },
          { id: 'reports', label: 'Financial Reports', icon: BarChart3 },
          { id: 'audit', label: 'Audit Logs', icon: ShieldCheck },
        ];
      case 'HR':
        return [
          { id: 'dashboard', label: 'HR Dashboard', icon: LayoutDashboard },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'push-settings', label: 'Push Device Settings', icon: BellRing },
          { id: 'profile', label: 'Profile Settings', icon: Settings },
          { id: 'open-raise', label: 'Open Raise & Points', icon: Zap },
          { id: 'repair-logs', label: 'Field Repair Logs', icon: ClipboardList },
          { id: 'remittance-report', label: 'Remittance & Collection Report', icon: FileText },
          { id: 'technicians-room', label: 'Technicians Operations Room', icon: UserCheck },
          { id: 'employees', label: 'Employee & Staff Roles', icon: Users },
          { id: 'attendance', label: 'Attendance & Leave', icon: Calendar },
          { id: 'payroll', label: 'Payroll Monitoring', icon: DollarSign },
          { id: 'remittances', label: 'Staff Cash Receiving', icon: Receipt },
          { id: 'benefits', label: 'Benefits & 13th Month', icon: ShieldCheck },
        ];
      case 'OFFICE_STAFF':
        return [
          { id: 'dashboard', label: 'Staff Dashboard', icon: LayoutDashboard },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'push-settings', label: 'Push Device Settings', icon: BellRing },
          { id: 'profile', label: 'Profile Settings', icon: Settings },
          { id: 'open-raise', label: 'Open Raise & Points', icon: Zap },
          { id: 'repair-logs', label: 'Field Repair Logs', icon: ClipboardList },
          { id: 'remittance-report', label: 'Remittance & Collection Report', icon: FileText },
          { id: 'technicians-room', label: 'Technicians Operations Room', icon: UserCheck },
          { id: 'collections', label: 'Daily Collection & OR', icon: CreditCard },
          { id: 'remittances', label: 'Daily Remittance to HR', icon: Receipt },
          { id: 'attendance', label: 'Personal Attendance', icon: Calendar },
        ];
      case 'TECHNICIAN':
        return [
          { id: 'dashboard', label: 'Technician Portal', icon: LayoutDashboard },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'push-settings', label: 'Job Alert Settings', icon: BellRing },
          { id: 'open-raise', label: 'Open Raise Pool', icon: Zap },
          { id: 'jobs', label: 'My Repair Line-up', icon: Wrench },
          { id: 'timer', label: 'Time In / Time Out', icon: Calendar },
          { id: 'salary', label: 'My Earnings', icon: DollarSign },
          { id: 'performance', label: 'Performance Points', icon: BarChart3 },
        ];
      default:
        return [];
    }
  };

  const modules = getModulesForRole(currentRole);

  return (
    <aside className={`w-80 bg-slate-900 text-slate-100 flex flex-col h-screen shadow-2xl border-r border-slate-800 fixed lg:relative z-50 transition-transform duration-300 ${
      mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
    }`}>
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Enhanced Brand Logo matching user uploaded graphic perfectly */}
          <div className="w-10 h-10 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center shadow-lg relative overflow-hidden border border-slate-700">
            <svg className="w-7 h-7 drop-shadow-md" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="38" y="38" width="50" height="46" rx="10" fill="#050505" transform="skewX(-20)"/>
              <rect x="12" y="16" width="50" height="46" rx="10" fill="#ff3b30" fillOpacity="0.92" transform="skewX(-20)"/>
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide text-white">C-NET SYSTEM</h1>
            <p className="text-xs text-blue-400 font-medium">
              {isTechnician ? 'Technician Portal' : 'Secure Enterprise Portal'}
            </p>
          </div>
        </div>
        {setMobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Logged In User</p>
          <p className="text-sm font-extrabold text-white">{currentUser.fullName}</p>
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
          isTechnician ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
        }`}>
          {currentUser.role}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        <div className="flex items-center justify-between px-3 mb-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            {isTechnician ? 'Technician Repair Menu' : 'Authorized Navigation'}
          </p>
          {isTechnician && (
            <span className="flex items-center gap-1 text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-mono">
              <Lock className="w-3 h-3" /> Secure
            </span>
          )}
        </div>

        {modules.map((m) => {
          const Icon = m.icon;
          const isActive = activeModule === m.id;
          return (
            <button
              key={m.id}
              onClick={() => {
                setActiveModule(m.id);
                if (setMobileOpen) setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isActive
                  ? isTechnician
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg shadow-amber-600/30'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 bg-slate-950/30">
        <button
          onClick={logout}
          className="w-full bg-slate-800 hover:bg-red-600/20 hover:border-red-500/50 hover:text-red-400 text-slate-300 border border-slate-700 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out / Lock Portal</span>
        </button>
      </div>
    </aside>
  );
};
