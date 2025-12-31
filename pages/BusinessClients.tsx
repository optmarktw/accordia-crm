

import React, { useState, useMemo } from 'react';
import { 
  Building, Search, Plus, AlertCircle, ChevronRight, Loader2, User, 
  X, Trash2, Check, ChevronLeft, ShieldCheck, Zap, 
  Mail, Phone, Users, Info, Briefcase, BadgeCheck, Settings, Eye, Download, FileSpreadsheet,
  ArrowRight, ShieldQuestion, Activity, Target, CheckCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { companiesHouseAPI, CompaniesHouseResponse } from '../services/companiesHouse.ts';
import { auditService } from '../services/auditService.ts';
import { ClientStatus, PracticeService, ClientServiceSelection, Officer, BusinessClient, Task } from '../types.ts';
import { usePractice } from '../contexts/PracticeContext.tsx';

type WizardStep = 1 | 2 | 3 | 4;

export const BusinessClients: React.FC = () => {
  const { businessClients, tasks, services, isLoading: isLoadingList, upsertBusinessClient, deleteBusinessClient } = usePractice();
  const [isAdding, setIsAdding] = useState(false);
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [companyNumber, setCompanyNumber] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [retrievedData, setRetrievedData] = useState<CompaniesHouseResponse | null>(null);
  const [error, setError] = useState<{message: string, type: 'auth' | 'not_found' | 'general'} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    id: '', company_name: '', company_number: '', company_type: '', company_status: '',
    incorporation_date: '', registered_office_address: '', utr_number: '',
    vat_number: '', contact_name: '', contact_email: '', contact_phone: '', officers: [] as Officer[],
    selectedServices: [] as ClientServiceSelection[], gdpr_consent: false
  });

  const filteredClients = useMemo(() => {
    let list = businessClients.filter(c => c.client_status === 'active');
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => 
        c.company_name.toLowerCase().includes(q) ||
        c.company_number.toLowerCase().includes(q)
      );
    }
    return list;
  }, [businessClients, searchQuery]);

  const getClientWorkflowProgress = (clientId: string) => {
    const clientTasks = tasks.filter(t => t.clientId === clientId);
    if (clientTasks.length === 0) return 0;
    const completed = clientTasks.filter(t => t.status === 'completed').length;
    return Math.round((completed / clientTasks.length) * 100);
  };

  const handleLookup = async () => {
    if (companyNumber.length < 1) return;
    setIsLookingUp(true);
    setError(null);
    try {
      const data = await companiesHouseAPI.lookup(companyNumber);
      setRetrievedData(data);
      setFormData(prev => ({
        ...prev,
        company_name: data.company_name, company_number: data.company_number,
        company_type: data.company_type, company_status: data.company_status,
        incorporation_date: data.incorporation_date,
        registered_office_address: data.registered_office_address, officers: data.officers
      }));
      auditService.log(`CoHouse Lookup: ${data.company_name}`, 'Onboarding');
      setCurrentStep(2);
    } catch (err: any) {
      if (err.message?.includes('AUTH_ERROR')) setError({ message: 'API Key authentication failed.', type: 'auth' });
      else if (err.message?.includes('NOT_FOUND')) setError({ message: 'Company number not found.', type: 'not_found' });
      else setError({ message: 'Connection to Companies House failed.', type: 'general' });
    } finally { setIsLookingUp(false); }
  };

  const handleSave = async () => {
    if (!formData.gdpr_consent) return;
    const client: BusinessClient = {
      ...formData,
      id: formData.id || crypto.randomUUID(),
      client_status: ClientStatus.ACTIVE, created_at: new Date().toISOString(),
      gdpr_consent_date: new Date().toISOString(), selected_services: formData.selectedServices,
      company_status: formData.company_status || 'active', gdpr_consent: true
    };
    await upsertBusinessClient(client);
    setIsAdding(false);
    setCurrentStep(1);
    setRetrievedData(null);
    setCompanyNumber('');
  };

  return (
    <div className="space-y-12 animate-in fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Business Clients</h1>
          <p className="text-gray-500 mt-1">Manage your corporate portfolio and onboard new engagements.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="bg-black text-white px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-gray-800 transition-all">
          <Plus size={18} /> New Engagement
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="relative max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by company name or number..." 
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-transparent rounded-full text-sm font-medium outline-none focus:ring-2 focus:ring-black focus:bg-white" 
            />
          </div>
        </div>

        {isLoadingList ? <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-gray-400" size={32} /></div> : (
          <table className="w-full text-left">
            <thead className="text-xs font-bold text-gray-500 bg-gray-50/50">
              <tr>
                <th className="px-6 py-4">Corporate Entity</th>
                <th className="px-6 py-4">Tax Identifiers</th>
                <th className="px-6 py-4">Onboarding Progress</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredClients.map(c => {
                const progress = getClientWorkflowProgress(c.id);
                return (
                  <tr key={c.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-5">
                       <p className="font-bold text-gray-900 text-sm">{c.company_name}</p>
                       <p className="text-xs text-gray-500">Co. No. {c.company_number}</p>
                    </td>
                    <td className="px-6 py-5">
                       <div className="flex flex-col gap-1 font-mono text-xs">
                         <span>UTR: {c.utr_number || 'N/A'}</span>
                         <span>VAT: {c.vat_number || 'N/A'}</span>
                       </div>
                    </td>
                    <td className="px-6 py-5">
                       <div className="flex items-center gap-3">
                         <div className="w-full bg-gray-200 rounded-full h-1.5"><div className="bg-black h-1.5 rounded-full" style={{ width: `${progress}%` }} /></div>
                         <span className="text-xs font-bold text-gray-500">{progress}%</span>
                       </div>
                    </td>
                    <td className="px-6 py-5">
                       <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase">{c.client_status}</span>
                    </td>
                    <td className="px-6 py-5 text-right">
                       <button className="p-2 text-gray-400 hover:text-black rounded-full transition-colors opacity-0 group-hover:opacity-100"><Eye size={18}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">New Engagement</h3>
                <p className="text-sm text-gray-500">Onboard a new corporate client via Companies House.</p>
              </div>
              <button onClick={() => setIsAdding(false)} className="p-2 text-gray-400 hover:text-black rounded-full transition-colors"><X size={20}/></button>
            </div>
            
            <div className="p-12">
              {currentStep === 1 && (
                <div className="space-y-8 animate-in fade-in">
                  <h4 className="font-bold text-lg text-center">Enter the UK Company Number</h4>
                  <div className="flex gap-3">
                    <input 
                      value={companyNumber} 
                      onChange={e => setCompanyNumber(e.target.value)} 
                      placeholder="e.g. 12345678" 
                      className="flex-1 bg-gray-100 border-transparent rounded-full px-6 py-4 font-mono font-bold text-lg text-center outline-none focus:ring-2 focus:ring-black"
                    />
                    <button onClick={handleLookup} disabled={isLookingUp} className="bg-black text-white px-8 py-4 rounded-full font-bold text-sm flex items-center gap-2">
                      {isLookingUp ? <Loader2 className="animate-spin" /> : 'Validate'}
                    </button>
                  </div>
                  {error && <p className="text-center text-red-600 text-sm font-bold">{error.message}</p>}
                </div>
              )}

              {currentStep >= 2 && retrievedData && (
                <div className="space-y-10 animate-in fade-in">
                  <div className="p-6 bg-gray-50 rounded-xl border border-gray-200 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-lg">{retrievedData.company_name}</h4>
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold flex items-center gap-2"><CheckCircle size={14}/> Validated</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                      <p><span className="font-bold text-gray-500">Number:</span> {retrievedData.company_number}</p>
                      <p><span className="font-bold text-gray-500">Status:</span> {retrievedData.company_status}</p>
                      <p><span className="font-bold text-gray-500">Incorporated:</span> {retrievedData.incorporation_date}</p>
                      <p><span className="font-bold text-gray-500">Type:</span> {retrievedData.company_type}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-bold">Primary Tax Identifiers (if known)</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <input value={formData.utr_number} onChange={e => setFormData({...formData, utr_number: e.target.value})} placeholder="Corporation Tax UTR" className="bg-gray-100 rounded-lg p-3 font-medium outline-none focus:ring-2 focus:ring-black" />
                      <input value={formData.vat_number} onChange={e => setFormData({...formData, vat_number: e.target.value})} placeholder="VAT Number" className="bg-gray-100 rounded-lg p-3 font-medium outline-none focus:ring-2 focus:ring-black" />
                    </div>
                  </div>
                  
                  <div className="pt-8 space-y-4">
                    <label className="flex items-start gap-4 p-6 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors">
                      <input type="checkbox" checked={formData.gdpr_consent} onChange={e => setFormData({...formData, gdpr_consent: e.target.checked})} className="mt-1 w-5 h-5 rounded border-gray-300 text-black focus:ring-black" />
                      <div>
                        <p className="font-bold">Authorization & Mandate</p>
                        <p className="text-sm text-gray-600 mt-1">I authorize Accordia CRM to manage statutory filings and Government Gateway credentials for this entity under UK professional standards.</p>
                      </div>
                    </label>
                    <button onClick={handleSave} disabled={!formData.gdpr_consent} className="w-full bg-black text-white py-4 rounded-full font-bold text-sm disabled:opacity-40 transition-all">
                      Finalize Engagement
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};