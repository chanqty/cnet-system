'use client';

import React, { useEffect, useState } from 'react';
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
import { NotificationSettingsModule } from './NotificationSettingsModule';
import { NotificationCenterModule } from './NotificationCenterModule';
import { NotificationMonitoringModule } from './NotificationMonitoringModule';
import { LayoutDashboard, Zap, Wrench, DollarSign, BellRing } from 'lucide-react';

export const MainLayout: React.FC = () => {
  const { currentUser, activeModule, setActiveModule, markNotificationRead } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js').catch((error) => {
        console.error('Unable to register the notification service worker:', error);
      });
    }
    if (new URLSearchParams(window.location.search).has('openRaiseJob')) {
      setActiveModule('open-raise');
    }
    const notificationId = new URLSearchParams(window.location.search).get('notificationId');
    if (notificationId && currentUser?.authUserId) void markNotificationRead(notificationId);
  }, [setActiveModule, markNotificationRead, currentUser?.authUserId]);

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
      case 'notifications':
        return <NotificationCenterModule />;
      case 'push-settings':
        return <NotificationSettingsModule />;
      case 'push-monitoring':
        return <NotificationMonitoringModule />;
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
      <div className="flex h-[100dvh] min-h-0 bg-slate-50 overflow-hidden relative">
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          ></div>
        )}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header setMobileOpen={setMobileOpen} />
          <main className={`flex-1 min-h-0 overflow-y-auto w-full p-3 sm:p-6 lg:p-8 ${currentUser.role === 'TECHNICIAN' ? 'pb-24 lg:pb-8' : ''}`}>
            {renderModule()}
          </main>
        </div>
        {currentUser.role === 'TECHNICIAN' && (
          <nav aria-label="Technician quick navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] pt-1 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
            {[
              { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
              { id: 'open-raise', label: 'Open Jobs', icon: Zap },
              { id: 'jobs', label: 'My Jobs', icon: Wrench },
              { id: 'salary', label: 'Earnings', icon: DollarSign },
              { id: 'push-settings', label: 'Alerts', icon: BellRing }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.id || (item.id === 'jobs' && activeModule === 'timer');
              return (
                <button key={item.id} type="button" onClick={() => setActiveModule(item.id)} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-bold ${active ? 'text-blue-700' : 'text-slate-500'}`}>
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </PullToRefresh>
  );
};
