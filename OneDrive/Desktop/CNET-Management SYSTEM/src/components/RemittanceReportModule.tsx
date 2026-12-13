'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { FileText, Printer, Download, Calendar, DollarSign, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import html2canvas from 'html2canvas';

export const RemittanceReportModule: React.FC = () => {
  const { collections, remittances, expenses, currentUser } = useApp();
  const [reportView, setReportView] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY'>('DAILY');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Filter collections based on Daily, Weekly, or Monthly view
  const filterCollectionsByView = () => {
    const sel = new Date(selectedDate);
    return collections.filter(c => {
      const cDate = new Date(c.date || selectedDate);
      if (reportView === 'DAILY') {
        return c.date === selectedDate;
      } else if (reportView === 'WEEKLY') {
        const diffTime = Math.abs(sel.getTime() - cDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      } else {
        return cDate.getMonth() === sel.getMonth() && cDate.getFullYear() === sel.getFullYear();
      }
    });
  };

  const activeCollections = filterCollectionsByView();

  const cashWithReceiptTotal = activeCollections
    .filter(c => c.method === 'CASH_WITH_OR')
    .reduce((acc, c) => acc + Number(c.amount || 0), 0);

  const xenditTotal = activeCollections
    .filter(c => c.method === 'XENDIT')
    .reduce((acc, c) => acc + Number(c.amount || 0), 0);

  const cashNoReceiptTotal = activeCollections
    .filter(c => c.method === 'CASH_VOUCHER')
    .reduce((acc, c) => acc + Number(c.amount || 0), 0);

  const totalExpenses = expenses
    .reduce((acc, e) => acc + Number(e.amount || 0), 0);

  const totalRemit = (cashWithReceiptTotal + xenditTotal) - totalExpenses;

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);

    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const element = reportRef.current;
      const opt = {
        margin:       10,
        filename:     `cnet_remittance_report_${reportView.toLowerCase()}_${selectedDate}.pdf`,
        image:        { type: 'jpeg' as const, quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm' as const, format: 'a4', orientation: 'portrait' as const }
      };

      await html2pdf().from(element).set(opt).save();
    } catch (err) {
      console.error('PDF generation failed', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPNG = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `cnet_remittance_report_${reportView.toLowerCase()}_${selectedDate}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('PNG export failed', err);
    } finally {
      setIsExporting(false);
    }
  };

  const cashReceiptList = activeCollections.filter(c => c.method === 'CASH_WITH_OR');
  const xenditList = activeCollections.filter(c => c.method === 'XENDIT');

  return (
    <div className="space-y-6 w-full">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm print:hidden">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Remittance & Collection Report</h2>
          <p className="text-slate-500 text-sm mt-0.5">Filter and sort financial reports by Daily, Weekly, or Monthly ranges.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadPDF}
            disabled={isExporting}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4 text-white" />
            <span>{isExporting ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>

          <button
            onClick={handleDownloadPNG}
            disabled={isExporting}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4 text-white" />
            <span>{isExporting ? 'Generating PNG...' : 'Download PNG'}</span>
          </button>
        </div>
      </div>

      {/* Official Template Card with Full Width */}
      <div id="printable-report" ref={reportRef} className="bg-white rounded-3xl border border-slate-300 shadow-2xl overflow-hidden w-full print:shadow-none print:border-none">

        {/* Header Banner */}
        <div style={{ backgroundColor: '#102a43' }} className="text-white p-6 text-center space-y-1">
          <h3 className="text-xl font-extrabold tracking-widest uppercase">C-NET INSTALLATIONS SERVICES</h3>
          <p className="text-xs font-bold tracking-widest text-slate-300 uppercase">{reportView} REMITTANCE REPORT</p>
        </div>

        {/* Metadata Section & Range Switcher */}
        <div className="p-6 border-b border-slate-200 space-y-3 text-sm font-semibold print:hidden">
          <div className="flex justify-between items-center py-2 bg-slate-50 px-4 rounded-xl border border-slate-200">
            <span className="text-slate-600">Sort Range View:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setReportView('DAILY')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${reportView === 'DAILY' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border'}`}
              >
                Daily
              </button>
              <button
                onClick={() => setReportView('WEEKLY')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${reportView === 'WEEKLY' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border'}`}
              >
                Weekly
              </button>
              <button
                onClick={() => setReportView('MONTHLY')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${reportView === 'MONTHLY' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border'}`}
              >
                Monthly
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 border-b border-slate-200 space-y-3 text-sm font-semibold">
          <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
            <span className="text-slate-600">Date Range / Filter</span>
            <span className="text-slate-900 font-mono">{reportView} ({selectedDate})</span>
          </div>
          <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
            <span className="text-slate-600">Staff</span>
            <span className="text-slate-900">{currentUser?.fullName || 'Sarah'}</span>
          </div>
          <div className="flex justify-between items-center py-1.5">
            <span className="text-slate-600">Attendance</span>
            <span className="text-slate-900">WHOLE DAY</span>
          </div>
        </div>

        {/* Total Cash Remit Banner */}
        <div className="bg-slate-50 border-y border-slate-200 p-6 text-center space-y-1">
          <p className="text-xs font-black text-slate-600 uppercase tracking-widest">TOTAL CASH REMIT ({reportView})</p>
          <p className="text-4xl font-black text-slate-900 tracking-tight font-mono">₱{totalRemit.toLocaleString()}.00</p>
        </div>

        {/* Period Summary */}
        <div className="p-6 border-b border-slate-200 space-y-3 text-sm">
          <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
            JANUARY 1 TO {selectedDate} ({reportView} SORT)
          </p>
          <div className="space-y-2 font-medium">
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-700">Cash with receipt</span>
              <span className="font-bold text-slate-900">₱{cashWithReceiptTotal.toLocaleString()}.00</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-700">Xendit</span>
              <span className="font-bold text-slate-900">₱{xenditTotal.toLocaleString()}.00</span>
            </div>
          </div>
          <div className="flex justify-between items-center px-4 py-3 bg-blue-50/80 rounded-xl font-black text-sm text-slate-900 border border-blue-100">
            <span className="tracking-wider">PERIOD TOTAL ({reportView})</span>
            <span className="text-blue-900 font-mono">₱{(cashWithReceiptTotal + xenditTotal).toLocaleString()}.00</span>
          </div>
        </div>

        {/* Today Collection Summary */}
        <div className="p-6 border-b border-slate-200 space-y-3 text-sm">
          <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">{reportView} COLLECTION SUMMARY</p>
          <div className="space-y-2 font-medium">
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-700">Cash with receipt</span>
              <span className="font-bold text-slate-900">₱{cashWithReceiptTotal.toLocaleString()}.00</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-700">Xendit</span>
              <span className="font-bold text-slate-900">₱{xenditTotal.toLocaleString()}.00</span>
            </div>
          </div>
          <div className="flex justify-between items-center px-4 py-3 bg-blue-100/80 rounded-xl font-black text-sm text-slate-900 border border-blue-200">
            <span className="tracking-wider">TOTAL RECEIPTED + XENDIT</span>
            <span className="text-blue-900 font-mono">₱{(cashWithReceiptTotal + xenditTotal).toLocaleString()}.00</span>
          </div>
        </div>

        {/* Transactions Breakdown */}
        <div className="p-6 space-y-4 text-sm border-b border-slate-200">
          <p className="text-xs font-black text-slate-900 uppercase tracking-widest">TRANSACTIONS ({reportView})</p>

          <div className="space-y-3">
            <div>
              <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">CASH NO RECEIPT</p>
              <p className="text-slate-800 font-medium text-xs mt-0.5">None</p>
            </div>

            <div>
              <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">CASH WITH RECEIPT</p>
              {cashReceiptList.length === 0 ? (
                <p className="text-slate-800 font-medium text-xs mt-0.5">None for this {reportView.toLowerCase()}</p>
              ) : (
                cashReceiptList.map((c, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1 text-xs border-b border-slate-50">
                    <span className="text-slate-800 font-medium">
                      OR/Ref {c.orNumber || c.ref} · {c.clientName} <span className="text-blue-600 font-semibold">(Collected by: {c.collectedBy})</span>
                    </span>
                    <span className="font-bold text-slate-900 font-mono">₱{Number(c.amount).toLocaleString()}.00</span>
                  </div>
                ))
              )}
            </div>

            <div>
              <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">XENDIT</p>
              {xenditList.length === 0 ? (
                <p className="text-slate-800 font-medium text-xs mt-0.5">None for this {reportView.toLowerCase()}</p>
              ) : (
                xenditList.map((c, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1 text-xs border-b border-slate-50">
                    <span className="text-slate-800 font-medium">
                      Ref {c.ref} · {c.clientName} <span className="text-blue-600 font-semibold">(Collected by: {c.collectedBy})</span>
                    </span>
                    <span className="font-bold text-slate-900 font-mono">₱{Number(c.amount).toLocaleString()}.00</span>
                  </div>
                ))
              )}
            </div>

            <div>
              <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">EXPENSES</p>
              {expenses.length === 0 ? (
                <p className="text-slate-800 font-medium text-xs mt-0.5">None</p>
              ) : (
                expenses.map((e, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1 text-xs">
                    <span className="text-slate-800 font-medium">{e.description || 'Operational expense'}</span>
                    <span className="font-bold text-slate-900 font-mono">₱{Number(e.amount).toLocaleString()}.00</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer Status */}
        <div className="p-5 bg-slate-50 text-center font-bold text-xs tracking-widest text-slate-600 uppercase">
          SUBMITTED · FOR ADMIN VERIFICATION
        </div>
      </div>
    </div>
  );
};
