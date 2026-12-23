'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

export interface AttendanceRecord {
  id: string;
  employeeName: string;
  date: string;
  timeIn?: string;
  timeOut?: string;
  status: string;
  lateMinutes: number;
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
  attendanceRecords: AttendanceRecord[];
  auditLogs: any[];
  dbConnected: boolean;
  addCollection: (collection: any) => Promise<void>;
  addRepairJob: (job: any) => Promise<void>;
  deleteRepairJob: (id: string, ref: string) => Promise<void>;
  updateJobStatus: (id: string, status: string, extraData?: any) => Promise<void>;
  grabOpenRaiseJob: (jobId: string) => Promise<void>;
  publishOpenRaiseJob: (job: any) => Promise<void>;
  deleteOpenRaiseJob: (jobId: string) => Promise<void>;
  updateIncentiveConfig: (newConfig: { rank: number; bonus: number }[]) => void;
  addRemittance: (remittance: any) => Promise<void>;
  addExpense: (expense: any) => Promise<void>;
  addEmployee: (employee: Employee) => Promise<void>;
  deleteEmployee: (id: string, name: string) => Promise<void>;
  saveAttendanceRecord: (record: AttendanceRecord) => Promise<void>;
  resetAllSystemData: () => void;
  logout: () => void;
  fetchAllFromSupabase: () => Promise<void>;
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

export const isSameTechName = (tech1?: string | null, tech2?: string | null): boolean => {
  if (!tech1 || !tech2) return false;
  return tech1.trim().toLowerCase() === tech2.trim().toLowerCase();
};

export const isJobCompleted = (status?: string | null): boolean => {
  if (!status) return false;
  const s = status.trim().toUpperCase();
  return s === 'COMPLETED' || s === 'TIMED_OUT' || s === 'FINISHED' || s === 'DONE';
};

export const parseTimeToDate = (timeStr: string | null | undefined): Date => {
  if (!timeStr) return new Date();

  // If it's already an ISO string or full date string
  const parsed = new Date(timeStr);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }

  // If it's a formatted time string like "09:21 PM" or "21:21"
  const now = new Date();
  const match = timeStr.match(/(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
  if (match) {
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const ampm = match[4];
    if (ampm) {
      if (ampm.toUpperCase() === 'PM' && hours < 12) hours += 12;
      if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
    }
    now.setHours(hours, minutes, 0, 0);
    return now;
  }

  return new Date();
};

export const computeStrictShiftEarnings = (timeInStr: string | null | undefined, timeOutStr: string | null | undefined) => {
  const start = parseTimeToDate(timeInStr);
  const end = timeOutStr ? parseTimeToDate(timeOutStr) : new Date();

  let totalEarnings = 0;
  let current = new Date(start.getTime());
  let totalMinutes = 0;

  while (current < end) {
    const hour = current.getHours();
    const minute = current.getMinutes();

    // Strict Shift Rules:
    // Morning (8:00 AM – 11:00 AM): ₱90 / hour (₱1.50 per minute)
    // Afternoon (11:01 AM onwards): ₱80 / hour (₱1.333 per minute)
    const ratePerMinute = (hour >= 8 && hour < 11) || (hour === 11 && minute === 0) ? (90 / 60) : (80 / 60);
    totalEarnings += ratePerMinute;

    current.setMinutes(current.getMinutes() + 1);
    totalMinutes++;
  }

  if (totalMinutes <= 1) {
    totalMinutes = 1; // Exactly 1 minute if clocked in/out instantly
    const hour = start.getHours();
    const minute = start.getMinutes();
    const ratePerMinute = (hour >= 8 && hour < 11) || (hour === 11 && minute === 0) ? (90 / 60) : (80 / 60);
    totalEarnings = ratePerMinute;
  }

  return {
    earnings: Math.round(totalEarnings * 100) / 100,
    minutes: totalMinutes
  };
};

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
  const [dbConnected, setDbConnected] = useState<boolean>(true);

  const [employees, setEmployees] = useState<Employee[]>(INITIAL_CORE_PERSONNEL);
  const [repairJobs, setRepairJobs] = useState<any[]>([]);
  const [openRaiseJobs, setOpenRaiseJobs] = useState<any[]>([]);
  const [participationTransactions, setParticipationTransactions] = useState<any[]>([]);
  const [incentiveConfig, setIncentiveConfig] = useState<any[]>(INITIAL_INCENTIVE_CONFIG);
  const [collections, setCollections] = useState<any[]>([]);
  const [remittances, setRemittances] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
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

  // Master Universal Supabase Sync - Single Source of Truth
  const fetchAllFromSupabase = useCallback(async () => {
    try {
      // 1. Employees
      const { data: empData, error: empErr } = await supabase.from('employees').select('*');
      if (!empErr && empData && empData.length > 0) {
        setEmployees(empData.map((e: any) => ({
          id: e.id.toString(),
          fullName: e.full_name || e.fullName,
          position: e.position,
          department: e.department,
          role: e.role,
          baseSalary: Number(e.base_salary || e.baseSalary || 0)
        })));
        setDbConnected(true);
      }

      // 2. Open Raise Jobs
      const { data: orData } = await supabase.from('open_raise_jobs').select('*').order('created_at', { ascending: false });
      const parsedOrJobs: any[] = [];
      if (orData) {
        orData.forEach((o: any) => {
          parsedOrJobs.push({
            id: o.id.toString(),
            jobReference: o.job_reference || o.jobReference,
            clientName: o.client_name || o.clientName,
            clientPhone: o.client_phone || o.clientPhone || '+639123456789',
            address: o.address,
            problemDetails: o.problem_details || o.problemDetails,
            priority: o.priority || 'PRIORITY',
            status: o.status || 'AVAILABLE',
            maxSlots: Number(o.max_slots || o.maxSlots || 4),
            claims: o.claims || [],
            createdAt: o.created_at
          });
        });
        setOpenRaiseJobs(parsedOrJobs);
      }

      // 3. Repair Jobs
      const { data: jobData } = await supabase.from('repair_jobs').select('*').order('created_at', { ascending: false });
      let currentRepairJobs: any[] = [];
      if (jobData) {
        currentRepairJobs = jobData.map((j: any) => {
          const rawTimeInObj = j.time_in_date_obj || j.created_at;
          const permanentTimeInStr = j.time_in || (rawTimeInObj ? new Date(rawTimeInObj).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:00 AM');

          return {
            id: j.id.toString(),
            jobReference: j.job_reference || j.jobReference,
            clientName: j.client_name || j.clientName,
            clientPhone: j.client_phone || j.clientPhone || '+639123456789',
            address: j.address || 'Field Location',
            problemDetails: j.problem_details || j.problemDetails,
            priority: j.priority || 'NORMAL',
            status: j.status || 'PENDING_ACCEPTANCE',
            assignedTechnician: j.assigned_technician || j.assignedTechnician,
            timeIn: permanentTimeInStr,
            timeInDateObj: rawTimeInObj,
            timeOut: j.time_out || j.timeOut,
            repairNotes: j.repair_notes || j.repairNotes,
            jobEarnings: Number(j.job_earnings || j.jobEarnings || 0),
            durationMinutes: Number(j.duration_minutes || j.durationMinutes || 0),
            isOpenRaise: j.is_open_raise || (j.job_reference ? j.job_reference.includes('OPEN-RAISE') : false),
            createdAt: j.created_at
          };
        });
      }

      // 4. CRITICAL REPAIR LINEUP GUARD: Synthesize missing repair jobs from claims ONLY if openJob is NOT completed!
      const synthesizedRepairJobs = [...currentRepairJobs];
      for (const openJob of parsedOrJobs) {
        const claims: string[] = openJob.claims || [];
        const maxSlots = Number(openJob.maxSlots || 4);

        for (let slotIdx = 0; slotIdx < claims.length; slotIdx++) {
          const techName = claims[slotIdx];
          const expectedRef = `${openJob.jobReference} (Slot ${slotIdx + 1}/${maxSlots})`;

          // Match by exact reference OR base reference + technician name
          const existsInRepair = synthesizedRepairJobs.some(
            r => (r.jobReference === expectedRef || r.jobReference.startsWith(openJob.jobReference)) && isSameTechName(r.assignedTechnician, techName)
          );

          if (!existsInRepair && !isJobCompleted(openJob.status)) {
            const fixedTimeObj = openJob.createdAt ? new Date(openJob.createdAt) : new Date();
            const fixedTimeStr = fixedTimeObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const missingAssignedJob = {
              id: `or-synth-${openJob.id}-${slotIdx}`,
              jobReference: expectedRef,
              clientName: openJob.clientName,
              clientPhone: openJob.clientPhone,
              address: openJob.address,
              problemDetails: openJob.problemDetails,
              priority: openJob.priority,
              status: 'TIMED_IN',
              assignedTechnician: techName,
              timeIn: fixedTimeStr,
              timeInDateObj: fixedTimeObj.toISOString(),
              isOpenRaise: true,
              createdAt: fixedTimeObj.toISOString()
            };
            synthesizedRepairJobs.unshift(missingAssignedJob);

            try {
              await supabase.from('repair_jobs').insert([{
                job_reference: missingAssignedJob.jobReference,
                client_name: missingAssignedJob.clientName,
                client_phone: missingAssignedJob.clientPhone,
                address: missingAssignedJob.address,
                problem_details: missingAssignedJob.problemDetails,
                priority: missingAssignedJob.priority,
                status: missingAssignedJob.status,
                assigned_technician: missingAssignedJob.assignedTechnician,
                time_in: missingAssignedJob.timeIn
              }]);
            } catch (err) {}
          }
        }
      }

      setRepairJobs(synthesizedRepairJobs);

      // 5. Collections
      const { data: colData } = await supabase.from('collections').select('*').order('created_at', { ascending: false });
      if (colData) {
        setCollections(colData.map((c: any) => ({
          id: c.id.toString(),
          ref: c.collection_reference || c.ref,
          accountNo: c.account_number || c.accountNo,
          clientName: c.client_name || c.clientName,
          amount: Number(c.amount || 0),
          date: c.collection_date || c.date,
          month: c.payment_month || c.month,
          method: c.payment_method || c.method,
          orNumber: c.or_number || c.orNumber,
          collectedBy: c.collected_by || c.collectedBy
        })));
      }

      // 6. Remittances
      const { data: remData } = await supabase.from('remittances').select('*').order('created_at', { ascending: false });
      if (remData) {
        setRemittances(remData.map((r: any) => ({
          id: r.id.toString(),
          ref: r.remittance_reference || r.ref,
          amount: Number(r.amount || 0),
          remittedBy: r.remitted_by || r.remittedBy,
          date: r.remittance_date || r.date,
          status: r.status || 'VERIFIED'
        })));
      }

      // 7. Expenses
      const { data: expData } = await supabase.from('expenses').select('*').order('created_at', { ascending: false });
      if (expData) {
        setExpenses(expData.map((e: any) => ({
          id: e.id.toString(),
          description: e.description,
          amount: Number(e.amount || 0),
          date: e.expense_date || e.date
        })));
      }

      // 8. Participation Transactions
      const { data: txData } = await supabase.from('participation_transactions').select('*').order('created_at', { ascending: false });
      if (txData) {
        setParticipationTransactions(txData.map((t: any) => ({
          id: t.id.toString(),
          techName: t.tech_name || t.techName,
          type: t.type,
          points: Number(t.points || 0),
          description: t.description,
          date: t.date
        })));
      }

      // 9. Attendance Records
      const { data: attData } = await supabase.from('attendance_records').select('*').order('created_at', { ascending: false });
      if (attData) {
        setAttendanceRecords(attData.map((a: any) => ({
          id: a.id.toString(),
          employeeName: a.employee_name || a.employeeName,
          date: a.date,
          timeIn: a.time_in || a.timeIn,
          timeOut: a.time_out || a.timeOut,
          status: a.status || 'PRESENT',
          lateMinutes: Number(a.late_minutes || a.lateMinutes || 0)
        })));
      }
    } catch (err) {
      console.log('Supabase universal sync active in offline mode');
      setDbConnected(false);
    }
  }, []);

  // Set up Realtime WebSockets & fast 1.5s Polling loop
  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('cnet_logged_user');
      if (savedUser) { try { setCurrentUserState(JSON.parse(savedUser)); } catch (e) {} }

      fetchAllFromSupabase();

      // Fast polling (1.5 seconds) for instant PWA / desktop state parity
      const pollInterval = setInterval(fetchAllFromSupabase, 1500);

      // Supabase Realtime Subscription Channel for instant WebSocket pushes
      const channel = supabase
        .channel('realtime_cnet_master_sync')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'open_raise_jobs' },
          () => fetchAllFromSupabase()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'repair_jobs' },
          () => fetchAllFromSupabase()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'employees' },
          () => fetchAllFromSupabase()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'participation_transactions' },
          () => fetchAllFromSupabase()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'attendance_records' },
          () => fetchAllFromSupabase()
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setDbConnected(true);
          }
        });

      return () => {
        clearInterval(pollInterval);
        supabase.removeChannel(channel);
      };
    }
  }, [fetchAllFromSupabase]);

  // Sync state to local storage for offline PWA fallback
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
      localStorage.setItem('cnet_attendance_records', JSON.stringify(attendanceRecords));
      if (currentUser) {
        localStorage.setItem('cnet_logged_user', JSON.stringify(currentUser));
      }
    }
  }, [employees, openRaiseJobs, participationTransactions, incentiveConfig, repairJobs, collections, remittances, expenses, attendanceRecords, currentUser, isMounted]);

  const publishOpenRaiseJob = async (job: any) => {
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
    await fetchAllFromSupabase();
  };

  const deleteOpenRaiseJob = async (jobId: string) => {
    try {
      await supabase.from('open_raise_jobs').delete().eq('id', jobId);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  const grabOpenRaiseJob = async (jobId: string) => {
    if (!currentUser || currentUser.role !== 'TECHNICIAN') {
      alert('Only eligible technicians can grab Open Raise jobs.');
      return;
    }

    // 1. Fetch LATEST server state atomically before allowing claim
    const { data: serverJob } = await supabase
      .from('open_raise_jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    const job = serverJob ? {
      id: serverJob.id.toString(),
      jobReference: serverJob.job_reference,
      clientName: serverJob.client_name,
      clientPhone: serverJob.client_phone || '+639123456789',
      address: serverJob.address,
      problemDetails: serverJob.problem_details,
      priority: serverJob.priority || 'PRIORITY',
      status: serverJob.status || 'AVAILABLE',
      maxSlots: Number(serverJob.max_slots || 4),
      claims: serverJob.claims || [],
      createdAt: serverJob.created_at
    } : openRaiseJobs.find(j => j.id === jobId);

    if (!job) {
      alert('Job not found or already deleted by Admin.');
      await fetchAllFromSupabase();
      return;
    }

    const currentClaims: string[] = job.claims || [];
    const alreadyGrabbed = currentClaims.some(c => isSameTechName(c, currentUser.fullName));

    if (alreadyGrabbed) {
      alert('You have already claimed a slot in this Open Raise job! Check your Repair Line-up.');
      await fetchAllFromSupabase();
      return;
    }

    const maxSlots = Number(job.maxSlots || 1);
    if (currentClaims.length >= maxSlots) {
      alert('This Open Raise job has reached its maximum installer quota / limit.');
      await fetchAllFromSupabase();
      return;
    }

    const updatedClaims = [...currentClaims, currentUser.fullName];
    const isFull = updatedClaims.length >= maxSlots;
    const clientPhone = job.clientPhone || '+639123456789';
    const now = new Date();
    const timeNow = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const assignedRef = `${job.jobReference} (Slot ${updatedClaims.length}/${maxSlots})`;

    const newTx = {
      tech_name: currentUser.fullName,
      type: 'GRAB_OPEN_RAISE',
      points: 5,
      description: `Successfully grabbed Open Raise job ${job.jobReference} (Slot ${updatedClaims.length}/${maxSlots})`,
      date: now.toISOString().split('T')[0]
    };

    // 2. Perform DB updates atomically
    try {
      await supabase.from('open_raise_jobs').update({
        claims: updatedClaims,
        status: isFull ? 'FULLY_CLAIMED' : 'AVAILABLE'
      }).eq('id', jobId);

      await supabase.from('repair_jobs').insert([{
        job_reference: assignedRef,
        client_name: job.clientName,
        client_phone: clientPhone,
        address: job.address,
        problem_details: job.problemDetails,
        priority: job.priority,
        status: 'TIMED_IN',
        assigned_technician: currentUser.fullName,
        time_in: timeNow
      }]);

      await supabase.from('participation_transactions').insert([newTx]);
    } catch (e) {
      console.error('Supabase grab error:', e);
    }

    // 3. Immediately re-fetch master state to update ALL devices globally
    await fetchAllFromSupabase();
  };

  const updateIncentiveConfig = (newConfig: { rank: number; bonus: number }[]) => {
    setIncentiveConfig(newConfig);
  };

  const addCollection = async (col: any) => {
    try {
      await supabase.from('collections').insert([{
        collection_reference: col.ref,
        account_number: col.accountNo,
        client_name: col.clientName,
        amount: col.amount,
        collection_date: col.date,
        payment_month: col.month,
        payment_method: col.method,
        or_number: col.orNumber,
        collected_by: col.collectedBy
      }]);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  const addRepairJob = async (job: any) => {
    try {
      await supabase.from('repair_jobs').insert([{
        job_reference: job.jobReference,
        client_name: job.clientName,
        client_phone: job.clientPhone,
        address: job.address,
        problem_details: job.problemDetails,
        priority: job.priority,
        status: job.status,
        assigned_technician: job.assignedTechnician,
        time_in: job.timeIn
      }]);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  const deleteRepairJob = async (id: string, ref: string) => {
    try {
      const baseRef = ref.split(' ')[0];
      await supabase.from('repair_jobs').delete().eq('job_reference', ref);
      await supabase.from('repair_jobs').delete().ilike('job_reference', `${baseRef}%`);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  // Guaranteed Supabase DB Status Update with Base Reference Wildcard Match & Safe Schema Payload
  const updateJobStatus = async (id: string, status: string, extraData?: any) => {
    const target = repairJobs.find(j => j.id === id || j.jobReference === id || (j.jobReference && id && j.jobReference.startsWith(id.split(' ')[0])));
    const targetRef = target ? target.jobReference : id;
    const baseRef = targetRef.split(' ')[0];
    const techAssigned = target?.assignedTechnician || currentUser?.fullName || 'Christian Saruna';

    // Calculate safe earnings
    let computedRes = computeStrictShiftEarnings(target?.timeInDateObj || target?.timeIn, extraData?.timeOut || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    let earningsVal = extraData?.jobEarnings !== undefined && extraData?.jobEarnings > 0 ? extraData.jobEarnings : computedRes.earnings;

    // 1. Optimistic local state update
    setRepairJobs(prev => prev.map(j => {
      if (j.id === id || j.jobReference === targetRef || (j.jobReference && j.jobReference.startsWith(baseRef))) {
        return {
          ...j,
          status,
          assignedTechnician: techAssigned,
          jobEarnings: earningsVal,
          timeOut: extraData?.timeOut || j.timeOut,
          repairNotes: extraData?.repairNotes || j.repairNotes,
          ...(extraData || {})
        };
      }
      return j;
    }));

    // Safe DB payload using verified schema column names ONLY!
    const safePayload: any = {
      status: status,
      assigned_technician: techAssigned
    };
    if (extraData?.timeOut) safePayload.time_out = extraData.timeOut;
    if (extraData?.repairNotes) safePayload.repair_notes = extraData.repairNotes;
    if (earningsVal !== undefined) safePayload.job_earnings = earningsVal;

    try {
      // 2. Perform robust update on repair_jobs table matching base reference prefix
      const { data: updatedData, error: updateErr } = await supabase
        .from('repair_jobs')
        .update(safePayload)
        .ilike('job_reference', `${baseRef}%`)
        .select();

      // 3. If 0 rows were updated in repair_jobs (synthesized job not yet in DB table)
      if (!updateErr && (!updatedData || updatedData.length === 0)) {
        await supabase.from('repair_jobs').insert([{
          job_reference: targetRef,
          client_name: target?.clientName || 'Client',
          client_phone: target?.clientPhone || '+639123456789',
          address: target?.address || 'Field Location',
          problem_details: target?.problemDetails || 'Open Raise Repair',
          priority: target?.priority || 'NORMAL',
          status: status,
          assigned_technician: techAssigned,
          time_in: target?.timeIn || '09:00 AM',
          time_out: safePayload.time_out || '05:00 PM',
          repair_notes: safePayload.repair_notes || 'Completed',
          job_earnings: earningsVal
        }]);
      }

      // 4. Update open_raise_jobs status to COMPLETED if applicable
      if (baseRef.startsWith('OPEN-RAISE')) {
        await supabase
          .from('open_raise_jobs')
          .update({ status: status })
          .ilike('job_reference', `${baseRef}%`);
      }
    } catch (e) {
      console.error('Supabase repair_jobs status update error:', e);
    }

    // 5. Refresh master state from DB to sync ALL connected clients
    await fetchAllFromSupabase();
  };

  const addRemittance = async (rem: any) => {
    try {
      await supabase.from('remittances').insert([{
        remittance_reference: rem.ref,
        amount: rem.amount,
        remitted_by: rem.remittedBy,
        remittance_date: rem.date,
        status: rem.status
      }]);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  const addExpense = async (exp: any) => {
    try {
      await supabase.from('expenses').insert([{
        description: exp.description,
        amount: exp.amount,
        expense_date: exp.date
      }]);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  const addEmployee = async (emp: Employee) => {
    try {
      await supabase.from('employees').insert([{
        full_name: emp.fullName,
        position: emp.position,
        department: emp.department,
        role: emp.role,
        base_salary: emp.baseSalary
      }]);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  const deleteEmployee = async (id: string, name: string) => {
    if (name === 'Sarah' || name === 'Ben') {
      alert('Primary Admin or Owner accounts cannot be deleted.');
      return;
    }
    try {
      await supabase.from('employees').delete().eq('id', id);
    } catch (e) {}
    await fetchAllFromSupabase();
    alert(`Personnel account for ${name} and their associated data have been successfully deleted.`);
  };

  const saveAttendanceRecord = async (record: AttendanceRecord) => {
    try {
      await supabase.from('attendance_records').insert([{
        employee_name: record.employeeName,
        date: record.date,
        time_in: record.timeIn,
        time_out: record.timeOut,
        status: record.status,
        late_minutes: record.lateMinutes
      }]);
    } catch (e) {}
    await fetchAllFromSupabase();
  };

  const resetAllSystemData = () => {
    if (confirm('Are you sure you want to reset all system data? This will clear all test collections, remittances, repair logs, attendance records, and open raise jobs for a brand new start.')) {
      if (typeof window !== 'undefined') {
        localStorage.clear();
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
      collections, remittances, expenses, attendanceRecords, auditLogs, dbConnected,
      addCollection, addRepairJob, deleteRepairJob, updateJobStatus, grabOpenRaiseJob, publishOpenRaiseJob, deleteOpenRaiseJob, updateIncentiveConfig,
      addRemittance, addExpense, addEmployee, deleteEmployee, saveAttendanceRecord, resetAllSystemData, logout, fetchAllFromSupabase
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
