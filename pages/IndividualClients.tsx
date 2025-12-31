
import React, { useState, useMemo } from 'react';
import { 
  Users, Search, Plus, User, AlertTriangle, Loader2, MoreVertical,
  Building, MapPin, ShieldCheck, Check, X, FileText, AlertCircle,
  ChevronLeft, ChevronRight, Trash2, Filter, Upload, Image as ImageIcon,
  UserCheck, Clock, Mail, Phone, CreditCard, ShieldAlert, Gavel, Info,
  Eye, FileSpreadsheet, Download, BadgeCheck
} from 'lucide-react';
import { auditService } from '../services/auditService.ts';
import { IndividualClient, ClientStatus, PracticeService, ClientServiceSelection, ServiceFrequency } from '../types.ts';
import { usePractice } from '../contexts/PracticeContext.tsx';

export const IndividualClients: React.FC = () => {
  const { individualClients, services, isLoading, upsertIndividualClient, deleteIndividualClient } = usePractice();
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formData, setFormData] = useState({
    title: 'Mr', firstName: '', lastName: '', dob: '', email: '', phone: '',
    niNumber: '', hasUtr: false, utr_number: '', gdpr_consent: false
  });

  const filteredClients = useMemo(() => {
    let result = individualClients.filter(c => c.client_status === ClientStatus.ACTIVE);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => 
        `${c.first_name} ${c.last_name}`.toLowerCase().includes(q) || 
        c.email.toLowerCase().includes(q) ||
        c.utr_number?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [individualClients, searchQuery]);

  const handleOnboard = async () => {
    if (!formData.gdpr_consent || !formData.firstName || !formData.lastName) return;
    const client: IndividualClient = {
      id: crypto.randomUUID(),
      title: formData.title,
      first_name: formData.firstName,
      last_name: formData.lastName,
      date_of_birth: formData.dob,
      email: formData.email,
      phone: formData.phone,
      address_line_1: '', postcode: '', // These can be added later
      ni_number: formData.niNumber,
      has_utr: formData.hasUtr,
      utr_number: formData.utr_number,
      selected_services: [],
      client_status: ClientStatus.ACTIVE,
      created_at: new Date().toISOString(),
      gdpr_consent: true,
      gdpr_consent_date: new Date().toISOString()
    };
    await upsertIndividualClient(client);
    auditService.log(`Individual Onboarded: ${client.first_name} ${client.last_name}`, 'Onboarding');
    setIsAdding(false);
  };

  return (
    <div className="space-y-12 animate-in fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Personal Clients</h1>
          <p className="text-gray-500 mt-1">Manage your self-assessment and personal tax portfolio.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="bg-black text-white px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-gray-800 transition-all">
          <Plus size={18} /> Add Individual
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or UTR..." 
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-transparent rounded-full text-sm font-medium outline-none focus:ring-2 focus:ring-black focus:bg-white" 
            />
          </div>
        </div>

        {isLoading ? <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-gray-400" size={32} /></div> : (
          <table className="w-full text-left">
            <thead className="text-xs font-bold text-gray-500 bg-gray-50/50">
              <tr>
                <th className="px-6 py-4">Client Name</th>
                <th className="px-6 py-4">Tax Identifiers</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClients.map(c => (
                <tr key={c.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-5">
                    <p className="font-bold text-gray-900 text-sm">{c.title} {c.first_name} {c.last_name}</p>
                    <p className="text-xs text-gray-500">{c.date_of_birth}</p>
                  </td>
                  <td className="px-6 py-5 font-mono text-xs">
                    <p>UTR: {c.utr_number || 'UNSET'}</p>
                    <p>NI: {c.ni_number || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-5 text-sm">{c.email}</td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase">{c.client_status}</span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-gray-400 hover:text-black rounded-full transition-colors"><Eye size={18}/></button>
                      <button onClick={() => deleteIndividualClient(c.id)} className="p-2 text-gray-400 hover:text-red-600 rounded-full transition-colors"><Trash2 size={18}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Add Individual</h3>
                <p className="text-sm text-gray-500">Create a new personal tax client record.</p>
              </div>
              <button onClick={() => setIsAdding(false)} className="p-2 text-gray-400 hover:text-black rounded-full transition-colors"><X size={20}/></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="text-xs font-bold text-gray-500">Title</label>
                  <select value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full mt-1 bg-gray-100 rounded-lg p-3 font-medium outline-none focus:ring-2 focus:ring-black">
                    <option>Mr</option><option>Mrs</option><option>Ms</option><option>Dr</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-gray-500">Full Legal Name *</label>
                  <div className="flex gap-2 mt-1">
                    <input required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} placeholder="First Name" className="w-1/2 bg-gray-100 rounded-lg p-3 font-medium outline-none focus:ring-2 focus:ring-black" />
                    <input required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} placeholder="Last Name" className="w-1/2 bg-gray-100 rounded-lg p-3 font-medium outline-none focus:ring-2 focus:ring-black" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500">Email Address</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full mt-1 bg-gray-100 rounded-lg p-3 font-medium outline-none focus:ring-2 focus:ring-black" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500">Date of Birth</label>
                  <input type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full mt-1 bg-gray-100 rounded-lg p-3 font-medium outline-none focus:ring-2 focus:ring-black" />
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-gray-700">Has Self Assessment UTR?</label>
                  <button onClick={() => setFormData({...formData, hasUtr: !formData.hasUtr})} className={`w-12 h-7 rounded-full transition-all relative ${formData.hasUtr ? 'bg-black' : 'bg-gray-300'}`}>
                    <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow ${formData.hasUtr ? 'left-6' : 'left-1'}`} />
                  </button>
                </div>
                {formData.hasUtr && (
                  <input value={formData.utr_number} onChange={e => setFormData({...formData, utr_number: e.target.value})} placeholder="10-Digit Personal UTR Number" className="w-full mt-3 bg-white rounded-lg p-3 font-medium outline-none ring-1 ring-gray-200 focus:ring-2 focus:ring-black" />
                )}
              </div>
              
              <div className="pt-4 space-y-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" checked={formData.gdpr_consent} onChange={e => setFormData({...formData, gdpr_consent: e.target.checked})} className="mt-1 w-5 h-5 rounded border-gray-300 text-black focus:ring-black" />
                  <p className="text-sm text-gray-600">The practice is granted explicit permission to manage Personal Tax returns and HMRC correspondence under UK GDPR for this individual.</p>
                </label>
                <button onClick={handleOnboard} disabled={!formData.gdpr_consent} className="w-full bg-black text-white py-4 rounded-full font-bold text-sm disabled:opacity-40 transition-all">
                  Onboard Individual
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
