'use client';

import React, { useState } from 'react';
import { useApp, UserRole } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { Users, UserPlus, Shield, Briefcase, DollarSign, Mail, Lock, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';

export const EmployeesModule: React.FC = () => {
  const { employees, repairJobs, deleteEmployee, currentUser, fetchAllFromSupabase } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [linkEmployeeId, setLinkEmployeeId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [position, setPosition] = useState('Technician');
  const [department, setDepartment] = useState('Field');
  const [role, setRole] = useState<UserRole>('TECHNICIAN');
  const [baseSalary, setBaseSalary] = useState('15000');

  const [toastMessage, setToastMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAdminOrOwner = currentUser?.role === 'ADMIN' || currentUser?.role === 'OWNER';
  const unlinkedEmployees = employees.filter((employee) => !employee.authUserId);
  const employeeToLink = unlinkedEmployees.find((employee) => employee.id === linkEmployeeId);

  const handleDeleteStaff = (id: string, name: string, role: string) => {
    if (!isAdminOrOwner) {
      alert('Permission denied. Only Admin and Owner can delete staff users and their data.');
      return;
    }
    if (name === 'Sarah' || name === 'Ben') {
      alert('Primary Admin and Owner accounts cannot be deleted.');
      return;
    }
    if (confirm(`Are you sure you want to delete staff user ${name} (${role}) and all their associated data?`)) {
      deleteEmployee(id, name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isAdminOrOwner) {
      setErrorMsg('Permission denied. Only Admin (Sarah) and Owner (Ben) can create staff accounts.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Your secure session expired. Please sign in again.');
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          employeeId: linkEmployeeId || undefined,
          fullName: employeeToLink ? undefined : fullName.trim(),
          email: email.trim(),
          password,
          position: employeeToLink ? undefined : position,
          department: employeeToLink ? undefined : department,
          role: employeeToLink ? undefined : role,
          baseSalary: employeeToLink ? undefined : Number(baseSalary)
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to create the account.');

      await fetchAllFromSupabase();
      setShowModal(false);
      setToastMessage(employeeToLink
        ? `Sign-in account linked to ${employeeToLink.fullName} (${employeeToLink.role}).`
        : `Authenticated account for ${fullName.trim()} (${role}) created successfully.`);
      setTimeout(() => setToastMessage(''), 5000);
      setLinkEmployeeId('');
      setFullName('');
      setEmail('');
      setPassword('');
      setPosition('Technician');
      setDepartment('Field');
      setRole('TECHNICIAN');
      setBaseSalary('15000');
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to create the account. Check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTechnicianEarnings = (techName: string) => {
    const techJobs = repairJobs.filter(j => j.assignedTechnician === techName && j.status === 'COMPLETED');
    const total = techJobs.reduce((acc, j) => {
      const val = j.jobEarnings && j.jobEarnings !== 150 ? Number(j.jobEarnings) : 8.00;
      return acc + val;
    }, 0);
    return total;
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Employee & User Role Management</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {isAdminOrOwner
              ? 'Authorized Access (Admin / Owner): You can manually create staff, HR, and technician accounts, and delete personnel data.'
              : 'Viewing company personnel records.'}
          </p>
        </div>
        {isAdminOrOwner && (
          <button
            onClick={() => setShowModal(true)}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg hover:bg-blue-700 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-white" />
            <span>Add New Staff Account</span>
          </button>
        )}
      </div>

      {toastMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-sm animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Full Name</th>
                <th className="p-4 sm:p-5">Position</th>
                <th className="p-4 sm:p-5">Department</th>
                <th className="p-4 sm:p-5">System Role</th>
                <th className="p-4 sm:p-5">Salary / Commission Earnings</th>
                {isAdminOrOwner && <th className="p-4 sm:p-5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">No personnel accounts created yet.</td>
                </tr>
              ) : (
                employees.map((emp) => {
                  const isTech = emp.role === 'TECHNICIAN';
                  const techEarnings = isTech ? getTechnicianEarnings(emp.fullName) : 0;
                  const isPrimary = emp.fullName === 'Sarah' || emp.fullName === 'Ben';
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 sm:p-5 font-semibold text-slate-800 flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                          {emp.fullName[0]}
                        </div>
                        <span>{emp.fullName}</span>
                        {emp.fullName === 'Christian Saruna' && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold">Developer</span>
                        )}
                      </td>
                      <td className="p-4 sm:p-5 text-slate-600">{emp.position}</td>
                      <td className="p-4 sm:p-5 text-slate-600">{emp.department}</td>
                      <td className="p-4 sm:p-5">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          emp.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                          emp.role === 'OWNER' ? 'bg-amber-100 text-amber-700' :
                          emp.role === 'HR' ? 'bg-pink-100 text-pink-700' :
                          emp.role === 'OFFICE_STAFF' ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {emp.role}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5 font-bold font-mono text-emerald-600">
                        {isTech ? (
                          <div>
                            <span>₱{techEarnings.toFixed(2)}</span>
                            <span className="block text-[10px] font-sans font-normal text-slate-500">Connected Repair Commission</span>
                          </div>
                        ) : (
                          `₱${Number(emp.baseSalary).toLocaleString()}`
                        )}
                      </td>
                      {isAdminOrOwner && (
                        <td className="p-4 sm:p-5 text-right">
                          {!isPrimary ? (
                            <button
                              onClick={() => handleDeleteStaff(emp.id, emp.fullName, emp.role)}
                              className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors inline-flex items-center justify-center cursor-pointer"
                              title="Delete Staff Account & Data"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Protected</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && isAdminOrOwner && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Create or Link an Employee Account</h3>
            <p className="text-xs text-slate-500 mb-6">Link an existing employee without creating a duplicate, or add a new employee. Use a unique email and a password of at least 8 characters.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Employee Record</label>
                <select
                  value={linkEmployeeId}
                  onChange={(e) => setLinkEmployeeId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                >
                  <option value="">Create a new employee record</option>
                  {unlinkedEmployees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      Link existing: {employee.fullName} ({employee.role})
                    </option>
                  ))}
                </select>
              </div>

              {employeeToLink ? (
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm">
                  <p className="font-bold text-slate-800">{employeeToLink.fullName}</p>
                  <p className="mt-1 text-slate-600">{employeeToLink.position} · {employeeToLink.department} · {employeeToLink.role}</p>
                  <p className="mt-1 text-xs text-slate-500">The existing role, salary, and employee record will be preserved.</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="e.g. Jenevieve Cayetona"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Position</label>
                      <input
                        type="text"
                        value={position}
                        onChange={(e) => setPosition(e.target.value)}
                        required
                        placeholder="e.g. HR, Office Staff"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Department</label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        required
                        placeholder="e.g. HR, Operations"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">System Role Access</label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                      >
                        <option value="HR">HR Personnel</option>
                        <option value="OFFICE_STAFF">Office Staff</option>
                        <option value="TECHNICIAN">Technician / Installer</option>
                        <option value="ADMIN">Admin</option>
                        <option value="OWNER">Owner</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Base Salary (₱)</label>
                      <input
                        type="number"
                        value={baseSalary}
                        onChange={(e) => setBaseSalary(e.target.value)}
                        required
                        placeholder="18000"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Designated Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="name@cnet.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Initial Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      required
                      placeholder="Set initial password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={e => { e.preventDefault(); setShowModal(false); }}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-60"
                >
                  {isSubmitting
                    ? (employeeToLink ? 'Linking Account…' : 'Creating Account…')
                    : (employeeToLink ? 'Create and Link Sign-In Account' : 'Create Authenticated Employee Account')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
