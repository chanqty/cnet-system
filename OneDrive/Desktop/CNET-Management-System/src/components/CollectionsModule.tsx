'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { CreditCard, Plus, Receipt, Download } from 'lucide-react';

export const CollectionsModule: React.FC = () => {
  const { collections, addCollection, currentUser } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [accountNum, setAccountNum] = useState('');
  const [clientName, setClientName] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('CASH_WITH_OR');
  const [orNumber, setOrNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCol = {
      id: Date.now().toString(),
      ref: `COL-${Math.floor(1000 + Math.random() * 9000)}`,
      accountNum,
      clientName,
      amount: Number(amount),
      date: new Date().toISOString().split('T')[0],
      method,
      orNumber: method === 'CASH_WITH_OR' ? orNumber : 'N/A',
      collectedBy: currentUser?.fullName || 'Mc Loba'
    };
    addCollection(newCol);
    setShowModal(false);
    setAccountNum('');
    setClientName('');
    setAmount('');
    setOrNumber('');
  };

  const exportToStyledExcelXML = () => {
    const totalAmount = collections.reduce((acc, c) => acc + Number(c.amount || 0), 0);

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
  <Style ss:ID="Total">
   <Alignment ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#0b1f33"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#0b1f33"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
   </Borders>
   <Font ss:FontName="Segoe UI" ss:Size="11" ss:Bold="1" ss:Color="#0F172A"/>
   <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Collections Report">
  <Table>
   <Column ss:Width="110"/>
   <Column ss:Width="130"/>
   <Column ss:Width="160"/>
   <Column ss:Width="120"/>
   <Column ss:Width="140"/>
   <Column ss:Width="130"/>
   <Column ss:Width="130"/>
   <Column ss:Width="110"/>
   <Row ss:Height="28">
    <Cell ss:StyleID="Header"><Data ss:Type="String">Reference</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Account Number</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Client Name</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Amount (PHP)</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Payment Method</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">OR Number</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Collected By</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Date</Data></Cell>
   </Row>
   ${collections.map(c => `
   <Row ss:Height="22">
    <Cell ss:StyleID="Data"><Data ss:Type="String">${c.ref}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${c.accountNum}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${c.clientName}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="Number">${c.amount}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${c.method}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${c.orNumber}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${c.collectedBy}</Data></Cell>
    <Cell ss:StyleID="Data"><Data ss:Type="String">${c.date}</Data></Cell>
   </Row>
   `).join('')}
   <Row ss:Height="26">
    <Cell ss:StyleID="Total"><Data ss:Type="String">TOTAL COLLECTIONS</Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="Number">${totalAmount}</Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
   </Row>
  </Table>
 </Worksheet>
</Workbook>`;

    const blob = new Blob([xmlContent], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cnet_collections_styled_report_${new Date().toISOString().split('T')[0]}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Daily Client Collection & Xendit</h2>
          <p className="text-slate-500 text-sm mt-0.5">Record client payments, OR numbers, cash vouchers, and export professionally styled Excel reports.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportToStyledExcelXML}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Styled Excel (.xls)</span>
          </button>
          <button
            onClick={() => setShowModal(true)}
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            className="px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Record Collection</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-bold tracking-wider">
                <th className="p-4 sm:p-5">Reference</th>
                <th className="p-4 sm:p-5">Account Number</th>
                <th className="p-4 sm:p-5">Client Name</th>
                <th className="p-4 sm:p-5">Amount</th>
                <th className="p-4 sm:p-5">Payment Method</th>
                <th className="p-4 sm:p-5">OR / Ref Number</th>
                <th className="p-4 sm:p-5">Collected By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {collections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">No collection records found.</td>
                </tr>
              ) : (
                collections.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/85 transition-colors">
                    <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">{c.ref}</td>
                    <td className="p-4 sm:p-5 font-mono text-slate-600">{c.accountNum}</td>
                    <td className="p-4 sm:p-5 font-semibold text-slate-800">{c.clientName}</td>
                    <td className="p-4 sm:p-5 font-mono font-black text-emerald-600">₱{Number(c.amount).toLocaleString()}</td>
                    <td className="p-4 sm:p-5">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 inline-flex items-center gap-1">
                        {c.method}
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 font-mono text-slate-600">{c.orNumber}</td>
                    <td className="p-4 sm:p-5 font-semibold text-slate-700">{c.collectedBy}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Record Payment Collection</h3>
            <p className="text-xs text-slate-500 mb-6">Enter payment details for OR, Cash Voucher, or Xendit.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Account Number</label>
                <input
                  type="text"
                  value={accountNum}
                  onChange={(e) => setAccountNum(e.target.value)}
                  required
                  placeholder="ACC-XXXX"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Client Name</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                  placeholder="Client full name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Amount (₱)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Payment Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-500"
                >
                  <option value="CASH_WITH_OR">Cash with OR</option>
                  <option value="CASH_VOUCHER">Cash Voucher</option>
                  <option value="XENDIT">Xendit Payment</option>
                </select>
              </div>
              {method === 'CASH_WITH_OR' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">OR Number</label>
                  <input
                    type="text"
                    value={orNumber}
                    onChange={(e) => setOrNumber(e.target.value)}
                    required
                    placeholder="OR-XXXXX"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  className="px-6 py-3 rounded-xl text-sm font-extrabold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
                >
                  Save Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
