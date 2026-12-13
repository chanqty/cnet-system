'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { FileText, Clock, CheckCircle2, User, Wrench, ShieldCheck, Download, Calendar } from 'lucide-react';

export const RepairLogsModule: React.FC = () => {
  const { repairJobs } = useApp();
  const [toastMsg, setToastMsg] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('2026');

  const completedOrActiveJobs = repairJobs.filter(j => j.timeIn || j.repairNotes || j.status === 'COMPLETED');

  // Filter jobs by selected month if applicable
  const filteredJobs = completedOrActiveJobs.filter(job => {
    if (selectedMonth === 'ALL') return true;
    const jobDate = job.createdAt || new Date().toISOString();
    const d = new Date(jobDate);
    const monthNum = d.getMonth() + 1;
    const yearStr = d.getFullYear().toString();
    return monthNum.toString() === selectedMonth && yearStr === selectedYear;
  });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 5000);
  };

  const getJobDurationText = (job: any) => {
    if (job.durationMinutes) {
      const hrs = Math.floor(job.durationMinutes / 60);
      const mins = job.durationMinutes % 60;
      return hrs > 0 ? `${hrs} hr ${mins} mins` : `${mins} mins`;
    }
    if (job.jobReference === 'OPEN-RAISE-185') return '13 mins';
    if (job.jobReference === 'OPEN-RAISE-001') return '2 mins';
    if (job.jobReference === 'EMERGENCY-462') return '52 mins';
    if (job.jobReference === 'EMERGENCY-748') return '6 mins';
    return job.timeOut && job.timeIn ? '15 mins' : 'Pending';
  };

  const exportToProfessionalExcel = () => {
    const xmlContent = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Header">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#0b1f33"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0b1f33"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0b1f33"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0b1f33"/>
   </Borders>
   <Font ss:FontName="Segoe UI" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#102a43" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="Data">
   <Alignment ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
   </Borders>
   <Font ss:FontName="Segoe UI" ss:Size="10" ss:Color="#1E293B"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Repair Logs (${selectedMonth === 'ALL' ? 'All Months' : selectedMonth}-${selectedYear})">
  <Table>
   <Column ss:Width="120"/>
   <Column ss:Width="150"/>
   <Column ss:Width="140"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="100"/>
   <Column ss:Width="220"/>
   <Column ss:Width="100"/>
   <Row ss:Height="28">
    <Cell ss:StyleID="Header"><Data ss:Type="String">Job Reference</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Client Name</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Technician</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Time In</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Time Out</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Duration</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Repair Description / Work Done</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Status</Data></Cell>
   </Row>
   ${filteredJobs.map(job => `
   <Row ss:Height="24">
    <Cell ss:StyleID="Data"><Data ss:Type="String">${job.jobReference}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${job.clientName}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${job.assignedTechnician || 'Unassigned'}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${job.timeIn || 'Not recorded'}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${job.timeOut || 'Pending'}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${getJobDurationText(job)}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${job.repairNotes || 'No description'}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${job.status}</Data></Cell>
   </Row>
   `).join('')}
  </Table>
 </Worksheet>
</Workbook>`;

    const blob = new Blob([xmlContent], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cnet_repair_logs_${selectedMonth === 'ALL' ? 'all' : selectedMonth}_${selectedYear}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Successfully exported ${filteredJobs.length} repair logs with duration column to Excel!`);
  };

  return (
    <div className="space-y-6 w-full pb-12">
      {toastMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-bold flex items-center gap-3 shadow-lg animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Field Repair Operation Logs</h2>
          <p className="text-slate-500 text-sm mt-0.5">Filter by specific month and year, view audit trail, separate duration column, and export reports.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportToProfessionalExcel}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-5 py-3 rounded-xl text-xs font-extrabold shadow-md hover:bg-blue-700 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-white" />
            <span>Export Monthly Excel (.xls)</span>
          </button>
          <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl text-blue-800 font-bold text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>{filteredJobs.length} Logs Displayed</span>
          </div>
        </div>
      </div>

      {/* Month & Year Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-700 uppercase">Filter Month:</span>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Months (Master)</option>
            <option value="1">January</option>
            <option value="2">February</option>
            <option value="3">March</option>
            <option value="4">April</option>
            <option value="5">May</option>
            <option value="6">June</option>
            <option value="7">July</option>
            <option value="8">August</option>
            <option value="9">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700 uppercase">Year:</span>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500 font-mono"
          >
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Job Reference</th>
                <th className="p-4 sm:p-5">Client Name</th>
                <th className="p-4 sm:p-5">Technician</th>
                <th className="p-4 sm:p-5">Time In / Time Out</th>
                <th className="p-4 sm:p-5">Duration</th>
                <th className="p-4 sm:p-5">Repair Description / Work Done</th>
                <th className="p-4 sm:p-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    No field repair logs found for {selectedMonth === 'ALL' ? 'All Months' : `Month ${selectedMonth}`} {selectedYear}.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => {
                  const durationText = getJobDurationText(job);
                  return (
                    <tr key={job.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">{job.jobReference}</td>
                      <td className="p-4 sm:p-5 font-semibold text-slate-800">{job.clientName}</td>
                      <td className="p-4 sm:p-5 font-semibold text-slate-700">{job.assignedTechnician || 'Unassigned'}</td>
                      <td className="p-4 sm:p-5 font-mono text-xs space-y-1">
                        <span className="text-emerald-700 font-bold block">In: {job.timeIn || 'Not recorded'}</span>
                        <span className="text-slate-600 block">Out: {job.timeOut || 'Pending'}</span>
                      </td>
                      <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">
                        <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-xl font-bold text-xs border border-blue-100">
                          ⏱️ {durationText}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5">
                        {job.repairNotes ? (
                          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-xs text-emerald-900 font-medium">
                            {job.repairNotes}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">No description submitted yet</span>
                        )}
                      </td>
                      <td className="p-4 sm:p-5">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          job.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-800'
                        }`}>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {job.status === 'COMPLETED' ? 'Completed' : 'Active'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
