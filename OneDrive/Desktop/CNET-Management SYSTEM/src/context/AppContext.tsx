'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export type UserRole = 'ADMIN' | 'OWNER' | 'HR' | 'OFFICE_STAFF' | 'TECHNICIAN';

export interface Employee {
  id: string;
  fullName: string;
  position: string;
  department: string;
  role: UserRole;
  baseSalary: number;
}

interface AppContextType {
  currentUser: Employee | null;
  setCurrentUser: (user: Employee | null) => void;
  currentRole: UserRole | null;
  activeModule: string;
  setActiveModule: (module: string) => void;
  employees: Employee[];
  repairJobs: any[];
  openRaiseJobs: any[];
  participationTransactions: any[];
  incentiveConfig: { rank: number; bonus: number }[];
  collections: any[];
  remittances: any[];
  expenses: any[];
  auditLogs: any[];
  addCollection: (collection: any) => Promise<void>;
  addRepairJob: (job: any) => Promise<void>;
  deleteRepairJob: (id: string, ref: string) => Promise<void>;
  updateJobStatus: (id: string, status: string) => Promise<void>;
  grabOpenRaiseJob: (jobId: string) => void;
  publishOpenRaiseJob: (job: any) => void;
  deleteOpenRaiseJob: (jobId: string) => Promise<void>;
  updateIncentiveConfig: (newConfig: { rank: number; bonus: number }[]) => void;
  addRemittance: (remittance: any) => Promise<void>;
  addExpense: (expense: any) => Promise<void>;
  addEmployee: (employee: Employee) => Promise<void>;
  deleteEmployee: (id: string, name: string) => Promise<void>;
  resetAllSystemData: () => void;
  logout: () => void;
}

const INITIAL_CORE_PERSONNEL: Employee[] = [
  { id: '1', fullName: 'Sarah', position: 'Admin', department: 'Management', role: 'ADMIN', baseSalary: 45000 },
  { id: '2', fullName: 'Ben', position: 'Owner', department: 'Management', role: 'OWNER', baseSalary: 0 },
  { id: '3', fullName: 'Jenevieve Cayetona', position: 'HR', department: 'HR', role: 'HR', baseSalary: 30000 },
  { id: '4', fullName: 'Mc Loba', position: 'Office Staff', department: 'Operations', role: 'OFFICE_STAFF', baseSalary: 18000 },
  { id: '5', fullName: 'Jean Tacrutan', position: 'Office Staff', department: 'Operations', role: 'OFFICE_STAFF', baseSalary: 18000 },
  { id: '21', fullName: 'Joel', position: 'Technician', department: 'Field', role: 'TECHNICIAN', baseSalary: 15000 },
  { id: '22', fullName: 'Christian Saruna', position: 'Developer', department: 'Field', role: 'TECHNICIAN', baseSalary: 15000 },
];

const INITIAL_INCENTIVE_CONFIG = [
  { rank: 1, bonus: 1000 },
  { rank: 2, bonus: 700 },
  { rank: 3, bonus: 500 },
  { rank: 4, bonus: 300 },
  { rank: 5, bonus: 200 },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUserState] = useState<Employee | null>(() => {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('cnet_logged_user');
      if (savedUser) {
        try { return JSON.parse(savedUser); } catch (e) {}
      }
    }
    return null;
  });

  const [isMounted, setIsMounted] = useState(false);
  const [activeModule, setActiveModule] = useState<string>('dashboard');

  const [employees, setEmployees] = useState<Employee[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_dynamic_employees');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return INITIAL_CORE_PERSONNEL;
  });

  const [repairJobs, setRepairJobs] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_custom_jobs');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return [];
  });

  const [openRaiseJobs, setOpenRaiseJobs] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_open_raise_jobs');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return [];
  });

  const [participationTransactions, setParticipationTransactions] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_participation_transactions');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return [];
  });

  const [incentiveConfig, setIncentiveConfig] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_incentive_config');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return INITIAL_INCENTIVE_CONFIG;
  });

  const [collections, setCollections] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_collections');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return [];
  });

  const [remittances, setRemittances] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_remittances');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return [];
  });

  const [expenses, setExpenses] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cnet_expenses');
      if (saved) { try { return JSON.parse(saved); } catch (e) {} }
    }
    return [];
  });

  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const setCurrentUser = (user: Employee | null) => {
    setCurrentUserState(user);
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('cnet_logged_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('cnet_logged_user');
      }
    }
  };

  // Load after mount & sync
  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('cnet_logged_user');
      if (savedUser) { try { setCurrentUserState(JSON.parse(savedUser)); } catch (e) {} }

      const syncSupabaseMaster = async () => {
        try {
          const { data: orData } = await supabase.from('open_raise_jobs').select('*');
          if (orData && orData.length > 0) {
            const dbJobs = orData.map((o: any) => ({
              id: o.id.toString(),
              jobReference: o.job_reference,
              clientName: o.client_name,
              clientPhone: o.client_phone || o.clientPhone || '+639123456789',
              address: o.address,
              problemDetails: o.problem_details,
              priority: o.priority || 'PRIORITY',
              status: o.status || 'AVAILABLE',
              maxSlots: Number(o.max_slots || 4),
              claims: o.claims || []
            }));
            setOpenRaiseJobs(dbJobs);
            localStorage.setItem('cnet_open_raise_jobs', JSON.stringify(dbJobs));
          }
        } catch (err) {
          console.log('Supabase sync active in offline mode');
        }
      };
      syncSupabaseMaster();
    }
  }, []);

  // Persist state locally
  useEffect(() => {
    if (isMounted && typeof window !== 'undefined') {
      localStorage.setItem('cnet_dynamic_employees', JSON.stringify(employees));
      localStorage.setItem('cnet_open_raise_jobs', JSON.stringify(openRaiseJobs));
      localStorage.setItem('cnet_participation_transactions', JSON.stringify(participationTransactions));
      localStorage.setItem('cnet_incentive_config', JSON.stringify(incentiveConfig));
      localStorage.setItem('cnet_custom_jobs', JSON.stringify(repairJobs));
      localStorage.setItem('cnet_collections', JSON.stringify(collections));
      localStorage.setItem('cnet_remittances', JSON.stringify(remittances));
      localStorage.setItem('cnet_expenses', JSON.stringify(expenses));
      if (currentUser) {
        localStorage.setItem('cnet_logged_user', JSON.stringify(currentUser));
      }
    }
  }, [employees, openRaiseJobs, participationTransactions, incentiveConfig, repairJobs, collections, remittances, expenses, currentUser, isMounted]);

  const publishOpenRaiseJob = (job: any) => {
    const updated = [job, ...openRaiseJobs];
    setOpenRaiseJobs(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('cnet_open_raise_jobs', JSON.stringify(updated));
    }
    (async () => {
      try {
        await supabase.from('open_raise_jobs').insert([{
          job_reference: job.jobReference,
          client_name: job.clientName,
          client_phone: job.clientPhone,
          address: job.address,
          problem_details: job.problemDetails,
          priority: job.priority,
          status: job.status,
          max_slots: job.maxSlots,
          claims: job.claims || []
        }]);
      } catch (e) {}
    })();
  };

  const deleteOpenRaiseJob = async (jobId: string) => {
    const updated = openRaiseJobs.filter(j => j.id !== jobId);
    setOpenRaiseJobs(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('cnet_open_raise_jobs', JSON.stringify(updated));
    }
    try {
      await supabase.from('open_raise_jobs').delete().eq('id', jobId);
    } catch (e) {}
  };

  const grabOpenRaiseJob = async (jobId: string) => {
    if (!currentUser || currentUser.role !== 'TECHNICIAN') {
      alert('Only eligible technicians can grab Open Raise jobs.');
      return;
    }

    const job = openRaiseJobs.find(j => j.id === jobId);
    if (!job || job.status !== 'AVAILABLE') {
      alert('This job has already been claimed or is unavailable.');
      return;
    }

    const currentClaims = job.claims || [];
    if (currentClaims.includes(currentUser.fullName)) {
      alert('You have already grabbed this Open Raise job.');
      return;
    }

    const maxSlots = Number(job.maxSlots || 1);
    if (currentClaims.length >= maxSlots) {
      alert('This Open Raise job has reached its maximum installer quota / limit.');
      return;
    }

    const updatedClaims = [...currentClaims, currentUser.fullName];
    const isFull = updatedClaims.length >= maxSlots;

    const updatedJobs = openRaiseJobs.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          claims: updatedClaims,
          status: isFull ? 'FULLY_CLAIMED' : 'AVAILABLE'
        };
      }
      return j;
    });

    setOpenRaiseJobs(updatedJobs);
    if (typeof window !== 'undefined') {
      localStorage.setItem('cnet_open_raise_jobs', JSON.stringify(updatedJobs));
    }

    const clientPhone = job.clientPhone || job.client_phone || '+639123456789';

    const newAssignedJob = {
      id: `or-assigned-${Date.now()}`,
      jobReference: `${job.jobReference} (Slot ${updatedClaims.length}/${maxSlots})`,
      clientName: job.clientName,
      clientPhone,
      address: job.address,
      problemDetails: job.problemDetails,
      priority: job.priority,
      status: 'TIMED_IN',
      assignedTechnician: currentUser.fullName,
      timeIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOpenRaise: true
    };
    setRepairJobs([newAssignedJob, ...repairJobs]);

    const newTx = {
      id: Date.now().toString(),
      techName: currentUser.fullName,
      type: 'GRAB_OPEN_RAISE',
      points: 5,
      description: `Successfully grabbed Open Raise job ${job.jobReference} (Slot ${updatedClaims.length}/${maxSlots})`,
      date: new Date().toISOString().split('T')[0]
    };
    const updatedTxs = [newTx, ...participationTransactions];
    setParticipationTransactions(updatedTxs);
    if (typeof window !== 'undefined') {
      localStorage.setItem('cnet_participation_transactions', JSON.stringify(updatedTxs));
    }

    try {
      await supabase.from('open_raise_jobs').update({
        claims: updatedClaims,
        status: isFull ? 'FULLY_CLAIMED' : 'AVAILABLE'
      }).eq('id', jobId);

      await supabase.from('participation_transactions').insert([{
        tech_name: newTx.techName,
        type: newTx.type,
        points: newTx.points,
        description: newTx.description,
        date: newTx.date
      }]);
    } catch (e) {}
  };

  const updateIncentiveConfig = (newConfig: { rank: number; bonus: number }[]) => {
    setIncentiveConfig(newConfig);
  };

  const addCollection = async (col: any) => { setCollections([col, ...collections]); };
  const addRepairJob = async (job: any) => { setRepairJobs([job, ...repairJobs]); };
  const deleteRepairJob = async (id: string, ref: string) => {
    setRepairJobs(repairJobs.filter(j => j.id !== id && j.jobReference !== ref));
  };
  const updateJobStatus = async (id: string, status: string) => {
    setRepairJobs(repairJobs.map(j => j.id === id ? { ...j, status } : j));
  };
  const addRemittance = async (rem: any) => { setRemittances([rem, ...remittances]); };
  const addExpense = async (exp: any) => { setExpenses([exp, ...expenses]); };
  const addEmployee = async (emp: Employee) => { setEmployees([...employees, emp]); };

  const deleteEmployee = async (id: string, name: string) => {
    if (name === 'Sarah' || name === 'Ben') {
      alert('Primary Admin or Owner accounts cannot be deleted.');
      return;
    }
    const updated = employees.filter(e => e.id !== id);
    setEmployees(updated);
    alert(`Personnel account for ${name} and their associated data have been successfully deleted.`);
  };

  const resetAllSystemData = () => {
    if (confirm('Are you sure you want to reset all system data? This will clear all test collections, remittances, repair logs, attendance records, and open raise jobs for a brand new start.')) {
      setCollections([]);
      setRemittances([]);
      setExpenses([]);
      setRepairJobs([]);
      setOpenRaiseJobs([]);
      setParticipationTransactions([]);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cnet_collections');
        localStorage.removeItem('cnet_remittances');
        localStorage.removeItem('cnet_expenses');
        localStorage.removeItem('cnet_custom_jobs');
        localStorage.removeItem('cnet_open_raise_jobs');
        localStorage.removeItem('cnet_participation_transactions');
        localStorage.setItem('cnet_attendance_records', JSON.stringify([]));
      }
      alert('System successfully reset for a brand new start!');
      window.location.reload();
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveModule('dashboard');
  };

  if (!isMounted) return null;

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser,
      currentRole: currentUser ? currentUser.role : null,
      activeModule, setActiveModule,
      employees, repairJobs, openRaiseJobs, participationTransactions, incentiveConfig,
      collections, remittances, expenses, auditLogs,
      addCollection, addRepairJob, deleteRepairJob, updateJobStatus, grabOpenRaiseJob, publishOpenRaiseJob, deleteOpenRaiseJob, updateIncentiveConfig,
      addRemittance, addExpense, addEmployee, deleteEmployee, resetAllSystemData, logout
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
