'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Menu, LogOut, Search, Bell, Shield, Radio, CheckCircle2 } from 'lucide-react';

export const Header: React.FC<{ setMobileOpen: (open: boolean) => void }> = ({ setMobileOpen }) => {
  const { currentUser, logout, dbConnected } = useApp();

  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-8 shadow-xs sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl lg:hidden cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="relative hidden sm:block w-72">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Global search accounts, clients, receipts..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Realtime Database Sync Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-[11px] font-bold text-emerald-800">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
          <span>{dbConnected ? 'Database Synced' : 'Syncing...'}</span>
        </div>

        <button className="p-2 text-slate-400 hover:text-slate-600 relative rounded-xl hover:bg-slate-50 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
          <div className="w-9 h-9 bg-blue-600 text-white font-extrabold rounded-xl flex items-center justify-center text-sm shadow-md shadow-blue-500/20">
            {currentUser?.fullName[0]}
          </div>

          <div className="hidden md:block">
            <p className="text-xs font-extrabold text-slate-900 leading-none">{currentUser?.fullName}</p>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mt-1">{currentUser?.position} • {currentUser?.department}</p>
          </div>

          <button
            onClick={logout}
            className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors cursor-pointer ml-1"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
