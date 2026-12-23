'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { Lock, ShieldCheck, Mail, AlertCircle, LogIn } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { setCurrentUser } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      });
      if (error || !data.user) {
        setAuthError(error?.message || 'Unable to sign in. Check your email and password.');
        return;
      }

      const { data: employee, error: employeeError } = await supabase
        .from('employees')
        .select('id, full_name, position, department, role, base_salary, auth_user_id, email')
        .eq('auth_user_id', data.user.id)
        .maybeSingle();
      if (employeeError || !employee) {
        await supabase.auth.signOut();
        setAuthError('Your sign-in is valid, but no employee profile is linked yet. Ask an administrator to link your account.');
        return;
      }

      setCurrentUser({
        id: String(employee.id),
        fullName: employee.full_name,
        position: employee.position,
        department: employee.department,
        role: employee.role,
        baseSalary: Number(employee.base_salary || 0),
        authUserId: employee.auth_user_id,
        email: employee.email || data.user.email || undefined
      });
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign in. Try again when your connection is stable.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          {/* Enhanced Brand Logo matching user uploaded graphic */}
          <div className="w-16 h-16 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl mx-auto flex items-center justify-center shadow-lg border border-slate-700 relative overflow-hidden">
            <svg className="w-10 h-10 drop-shadow-md" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="38" y="38" width="50" height="46" rx="10" fill="#050505" transform="skewX(-20)"/>
              <rect x="12" y="16" width="50" height="46" rx="10" fill="#ff3b30" fillOpacity="0.92" transform="skewX(-20)"/>
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-white">C-NET MANAGEMENT SYSTEM</h1>
          <p className="text-xs text-blue-400 font-medium">Secure Enterprise Sign-In Portal • Asia/Manila (₱)</p>
        </div>

        <div className="bg-slate-900 p-2 rounded-2xl border border-slate-800 text-center">
          <span className="text-xs font-bold text-white flex items-center justify-center gap-2">
            <LogIn className="w-4 h-4 text-blue-500" />
            <span>Sign In to Your Account</span>
          </span>
        </div>

        <form onSubmit={handleSignIn} className="space-y-4 pt-2">
          {authError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="e.g. sarah@cnet.com"
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500 shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500 shadow-inner"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="w-full py-3.5 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all mt-4 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5 text-white" />
            <span>{isLoading ? 'Signing In...' : 'Sign In to Secure Portal'}</span>
          </button>

          <div className="text-center pt-3 border-t border-slate-900">
            <p className="text-[11px] text-slate-500 font-medium">
              Note: New employee and technician accounts are created exclusively by Admin (Sarah) or Owner (Ben) inside the Employee Management module.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
