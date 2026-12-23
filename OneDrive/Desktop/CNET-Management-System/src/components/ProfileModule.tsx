'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { User, Shield, Briefcase, DollarSign, CheckCircle2, Key, Mail, Sparkles, Building2 } from 'lucide-react';

export const ProfileModule: React.FC = () => {
  const { currentUser, setCurrentUser } = useApp();

  if (!currentUser) {
    return <div className="p-8 text-center text-slate-500">Please sign in to view profile.</div>;
  }

  const [fullName, setFullName] = useState(currentUser.fullName);
  const [email] = useState(currentUser.email || '');
  const [position, setPosition] = useState(currentUser.position);
  const [department, setDepartment] = useState(currentUser.department);
  const [baseSalary, setBaseSalary] = useState(currentUser.baseSalary.toString());
  const [newPassword, setNewPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const isAdminOrOwner = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER';

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (newPassword) {
        const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });
        if (passwordError) throw passwordError;
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Your secure session expired. Please sign in again.');
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ fullName })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save profile changes.');
      setCurrentUser({ ...currentUser, fullName: result.fullName });
      setNewPassword('');
      setSuccessMsg(newPassword ? 'Profile and password updated successfully.' : 'Profile updated successfully.');
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to save profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 w-full pb-12">
      {/* Gorgeous Profile Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-8 rounded-3xl shadow-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-5 relative z-10">
          <div className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center font-black text-3xl shadow-2xl shadow-blue-500/30 border-2 border-white/20">
            {currentUser.fullName[0]}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{currentUser.fullName}</h2>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-xs font-extrabold uppercase tracking-widest">
                {currentUser.role}
              </span>
            </div>
            <p className="text-sm text-slate-300 font-medium mt-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400" /> {currentUser.position} • {currentUser.department} Department
            </p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/15 text-right relative z-10">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Base Salary / Rate</p>
          <p className="text-2xl font-black text-emerald-400 font-mono mt-0.5">₱{Number(currentUser.baseSalary).toLocaleString()}.00</p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">{errorMsg}</div>}

      {/* Profile Form Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10 w-full space-y-8">
        <form onSubmit={handleUpdate} className="space-y-8">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3 mb-6">Personal & Employment Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">Email Address (Login)</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    readOnly
                    required
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-600 focus:outline-none transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">Position Title</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={position}
                    readOnly
                    required
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-600 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">Department</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={department}
                    readOnly
                    required
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-600 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">Base Salary (₱)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    value={baseSalary}
                    readOnly
                    required
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-600 focus:outline-none transition-all font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3 mb-6">Security & Password Credentials</h3>
            <div className="max-w-md">
              <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">Change Password (minimum 8 characters)</label>
              <div className="relative">
                <Key className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  placeholder="Enter new password (optional)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end items-center pt-6 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSaving}
              style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
              className="px-8 py-3.5 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? 'Saving…' : 'Save Profile & Account Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
