
import React, { useState, useEffect } from 'react';
import { 
  CreditCard, FileText, Plus, Download, Filter, 
  Search, MoreVertical, ExternalLink, CheckCircle2,
  Clock, AlertCircle, TrendingUp, Building, User
} from 'lucide-react';
import { clientStorage } from '../services/clientStorage';
import { auditService } from '../services/auditService';

export const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // Mock invoice data for market-leading visual
      setInvoices([
        { id: 'INV-2024-001', client: 'FINSDEV LIMITED', amount: '£450.00', date: '2024-03-20', status: 'Paid', type: 'Statutory' },
        { id: 'INV-2024-002', client: 'TEN LTD', amount: '£1,250.00', date: '2024-03-21', status: 'Pending', type: 'Advisory' },
        { id: 'INV-2024-003', client: 'Individual: Dimitri Koh', amount: '£250.00', date: '2024-03-22', status: 'Overdue', type: 'Self Assessment' },
      ]);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Statutory Billing</h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Practice revenue management and client account ledgers.</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-white border border-gray-200 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-gray-50 transition-all shadow-sm">
            <Filter size={16} /> Filter Accounts
          </button>
          <button className="bg-blue-900 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-2xl hover:scale-105 transition-all">
            <Plus size={16} /> Create Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-emerald-50 p-8 rounded-[40px] border border-emerald-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-1">Total Paid YTD</p>
            <h4 className="text-3xl font-black text-emerald-900 uppercase">£42,840</h4>
          </div>
          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm"><CheckCircle2 size={28}/></div>
        </div>
        <div className="bg-amber-50 p-8 rounded-[40px] border border-amber-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-1">Awaiting Funds</p>
            <h4 className="text-3xl font-black text-amber-900 uppercase">£8,120</h4>
          </div>
          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-amber-600 shadow-sm"><Clock size={28}/></div>
        </div>
        <div className="bg-red-50 p-8 rounded-[40px] border border-red-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-red-800 uppercase tracking-widest mb-1">Overdue Arrears</p>
            <h4 className="text-3xl font-black text-red-900 uppercase">£1,250</h4>
          </div>
          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-red-600 shadow-sm"><AlertCircle size={28}/></div>
        </div>
      </div>

      <div className="bg-white rounded-[48px] border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-10 border-b border-gray-100 flex items-center justify-between">
           <div className="relative flex-1 max-w-lg">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
             <input placeholder="Search ledgers by client or INV ID..." className="w-full pl-12 pr-6 py-4 bg-gray-50 rounded-[20px] font-bold outline-none text-sm"/>
           </div>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-10 py-6">Invoice ID</th>
              <th className="px-10 py-6">Client Profile</th>
              <th className="px-10 py-6">Service Category</th>
              <th className="px-10 py-6">Statutory Amount</th>
              <th className="px-10 py-6">Account Status</th>
              <th className="px-10 py-6 text-right">Ledger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {invoices.map((inv, i) => (
              <tr key={i} className="hover:bg-gray-50/30 transition-colors group">
                <td className="px-10 py-8 font-mono font-black text-blue-900">{inv.id}</td>
                <td className="px-10 py-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 rounded-lg text-gray-400 group-hover:text-blue-900 transition-colors">
                      {inv.client.includes('Individual') ? <User size={16}/> : <Building size={16}/>}
                    </div>
                    <span className="font-black text-gray-900 uppercase tracking-tight text-sm">{inv.client}</span>
                  </div>
                </td>
                <td className="px-10 py-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">{inv.type}</td>
                <td className="px-10 py-8 font-black text-gray-900">{inv.amount}</td>
                <td className="px-10 py-8">
                  <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 
                    inv.status === 'Overdue' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {inv.status}
                  </span>
                </td>
                <td className="px-10 py-8 text-right">
                  <button className="p-3 text-gray-400 hover:text-blue-900 transition-all"><Download size={20}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};