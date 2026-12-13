'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { LoginScreen } from './LoginScreen';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Dashboard } from './Dashboard';
import { OperationsModule } from './OperationsModule';
import { CollectionsModule } from './CollectionsModule';
import { RemittanceModule } from './RemittanceModule';
import { EmployeesModule } from './EmployeesModule';
import { TechniciansRoomModule } from './TechniciansRoomModule';
import { ProfileModule } from './ProfileModule';
import { AuditLogsModule } from './AuditLogsModule';
import { RemittanceReportModule } from './RemittanceReportModule';
import { AttendanceModule } from './AttendanceModule';
import { PayrollModule } from './PayrollModule';
import { FinancialReportsModule } from './FinancialReportsModule';
import { RepairLogsModule } from './RepairLogsModule';
import { TechnicianTimerModule } from './TechnicianTimerModule';
import { TechnicianEarningsModule } from './TechnicianEarningsModule';
import { TechnicianPerformanceModule } from './TechnicianPerformanceModule';
import { OpenRaiseModule } from './OpenRaiseModule';
import { PullToRefresh } from './PullToRefresh';

export const MainLayout: React.FC = () => {
  const { currentUser, activeModule } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) {
    return <LoginScreen />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <Dashboard />;
      case 'profile':
        return <ProfileModule />;
      case 'open-raise':
        return <OpenRaiseModule />;
      case 'repair-logs':
        return <RepairLogsModule />;
      case 'remittance-report':
        return <RemittanceReportModule />;
      case 'technicians-room':
        return <TechniciansRoomModule />;
      case 'operations':
      case 'jobs':
        return <OperationsModule />;
      case 'timer':
        return <TechnicianTimerModule />;
      case 'salary':
        return <TechnicianEarningsModule />;
      case 'performance':
        return <TechnicianPerformanceModule />;
      case 'employees':
      case 'clients':
        return <EmployeesModule />;
      case 'collections':
        return <CollectionsModule />;
      case 'remittances':
        return <RemittanceModule />;
      case 'attendance':
        return <AttendanceModule />;
      case 'payroll':
        return <PayrollModule />;
      case 'reports':
        return <FinancialReportsModule />;
      case 'audit':
        return <AuditLogsModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <PullToRefresh>
      <div className="flex h-screen bg-slate-100 overflow-hidden relative">
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          ></div>
        )}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header setMobileOpen={setMobileOpen} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-8 w-full">
            {renderModule()}
          </main>
        </div>
      </div>
    </PullToRefresh>
  );
};
