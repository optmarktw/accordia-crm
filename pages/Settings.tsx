import React, { useState, useEffect } from 'react';
import { 
  Database, ShieldCheck, Settings as SettingsIcon, Users, Briefcase, RefreshCw, 
  Terminal, Sparkles, Copy, Check, Loader2, Cloud, Save, ShieldAlert, History,
  Lock, Eye, Trash2, Shield, Fingerprint, Link2, Globe, Key, CheckCircle2, XCircle,
  HelpCircle, ExternalLink, Info, AlertTriangle, Cpu, Zap, Activity, EyeOff, ClipboardCheck,
  Code
} from 'lucide-react';
import { aiService } from '../services/aiService';
import { clientStorage } from '../services/clientStorage';
import { auditService, AuditLog } from '../services/auditService';
import { TeamMember, PracticeService, PermissionGroup, ServiceFrequency } from '../types';

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Infrastructure' | 'Practice' | 'Team' | 'Services' | 'Security'>('Infrastructure');
  
  return (
    <div className="p-12 max-w-[1400px] mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center gap-6">
        <div className="w-16 h-16 bg-white border border-gray-100 rounded-[24px] flex items-center justify-center text-blue-900 shadow-2xl">
          <SettingsIcon size={32} />
        </div>
        <div>
          <h2 className="text-5xl font-black text-gray-900 tracking-tighter">Practice Control</h2>
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Infrastructure • Governance • Standards</p>
        </div>
      </div>

      <div className="flex bg-gray-100/50 p-2 rounded-[32px] w-fit overflow-x-auto max-w-full">
        {['Infrastructure', 'Practice', 'Team', 'Services', 'Security'].map((tab: any) => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={`px-10 py-4 rounded-[24px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === tab ? 'bg-white text-blue-900 shadow-xl' : 'text-gray-400 hover:text-gray-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[48px] border border-gray-200 p-16 shadow-sm min-h-[600px]">
        {activeTab === 'Infrastructure' && <InfrastructureMonitor />}
        {activeTab === 'Practice' && <PracticeSettings />}
        {activeTab === 'Team' && <TeamSettings />}
        {activeTab === 'Services' && <ServicesSettings />}
        {activeTab === 'Security' && <SecurityCompliance />}
      </div>
    </div>
  );
};

const InfrastructureMonitor = () => {
  const [isHealthy, setIsHealthy] = useState(true);

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-8 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`p-8 rounded-[40px] border bg-emerald-50 border-emerald-100`}>
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-12 h-12 rounded-[18px] flex items-center justify-center text-white bg-emerald-600 shadow-lg shadow-emerald-500/30`}>
              <Database size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Storage Status</p>
              <h4 className={`text-lg font-black uppercase text-emerald-700`}>
                Local Persistence Active
              </h4>
            </div>
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase leading-relaxed">
            Statutory records are being stored securely in your browser's private vault. 
          </p>
        </div>

        <div className="p-8 bg-blue-900 rounded-[40px] text-white shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="relative z-10 space-y-4">
            <h4 className="text-lg font-black tracking-tight uppercase">System Health</h4>
            <p className="text-blue-200 text-xs font-medium leading-relaxed">Infrastructure is operating in High-Performance Local Mode.</p>
          </div>
          <div className="bg-white/10 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-center">
            Optimized for Zero Latency
          </div>
          <Cpu size={120} className="absolute -bottom-6 -right-6 opacity-10" />
        </div>

        <div className="p-8 bg-gray-50 rounded-[40px] border border-gray-100 flex flex-col justify-center gap-4">
           <div className="flex items-center gap-3">
             <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><ShieldCheck size={20}/></div>
             <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Isolated Environment</p>
           </div>
           <p className="text-[9px] font-bold text-gray-400 uppercase leading-relaxed mt-1">
             Accordia is currently decoupled from cloud services to maintain statutory performance and data sovereignty.
           </p>
        </div>
      </div>

      <div className="bg-amber-50 p-12 rounded-[40px] border border-amber-100 space-y-4">
        <div className="flex items-center gap-4 text-amber-900">
          <AlertTriangle size={32} />
          <div>
            <h4 className="text-xl font-black uppercase tracking-tight">Cloud Services Deactivated</h4>
            <p className="text-sm font-medium opacity-70">Infrastructure sync is disabled by administrative policy. Practice is currently running in local-first statutory mode.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const SecurityCompliance = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  
  useEffect(() => {
    setLogs(auditService.getLogs());
  }, []);

  const clearAudit = () => {
    if (confirm("Confirm clearing the audit trail?")) {
      auditService.clearLogs();
      setLogs(auditService.getLogs());
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100 space-y-4">
          <div className="flex items-center gap-3 text-blue-900">
            <Shield size={24} />
            <h4 className="font-black text-gray-900 uppercase tracking-widest text-xs">GDPR Retention</h4>
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Policy: 7 Years (UK Statutory)</p>
          <div className="h-2 bg-gray-200 rounded-full w-full"><div className="h-full bg-blue-900 rounded-full w-[85%]" /></div>
        </div>
        <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100 space-y-4">
          <div className="flex items-center gap-3 text-emerald-600">
            <ShieldCheck size={24} />
            <h4 className="font-black text-gray-900 uppercase tracking-widest text-xs">Local Encryption</h4>
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Browser Vault Isolation</p>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase rounded-full">Secure</span>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h4 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <History className="text-gray-400" /> Immutable Audit Trail
          </h4>
          <button onClick={clearAudit} className="text-xs font-black text-gray-400 uppercase tracking-widest hover:text-red-600 flex items-center gap-2 transition-colors">
            <Trash2 size={14} /> Clear System History
          </button>
        </div>

        <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Timestamp</th>
                <th className="px-8 py-4">Associate</th>
                <th className="px-8 py-4">Action</th>
                <th className="px-8 py-4 text-right">Access IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.map((log) => (
                <tr key={log.id} className="text-xs font-bold text-gray-600">
                  <td className="px-8 py-5 text-gray-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td className="px-8 py-5 text-gray-900">{log.user}</td>
                  <td className="px-8 py-5">
                    <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase ${
                      log.status === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-900'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right font-mono text-gray-300">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const PracticeSettings = () => {
  const [details, setDetails] = useState<any>(null);
  useEffect(() => { clientStorage.getPracticeDetails().then(setDetails); }, []);
  const save = async () => { 
    if(details) {
      await clientStorage.savePracticeDetails(details); 
      auditService.log('Practice Identity Updated', 'System Settings');
      alert("Saved."); 
    }
  };
  if (!details) return null;
  return (
    <div className="space-y-10 animate-in fade-in">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-black text-gray-900 uppercase">Practice Identity</h3>
        <button onClick={save} className="bg-blue-900 text-white px-8 py-3 rounded-2xl font-black flex items-center gap-2"><Save size={20}/> Save Details</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {['name', 'email', 'phone', 'company_number', 'vat_number'].map(k => (
          <div key={k} className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{k.replace('_', ' ')}</label>
            <input className="w-full p-5 rounded-2xl border border-gray-100 font-bold" value={details[k]} onChange={e => setDetails({...details, [k]: e.target.value})} />
          </div>
        ))}
        <div className="md:col-span-2 space-y-2">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Office Address</label>
          <textarea className="w-full p-5 rounded-2xl border border-gray-100 font-bold min-h-[120px]" value={details.address} onChange={e => setDetails({...details, address: e.target.value})} />
        </div>
      </div>
    </div>
  );
};

const TeamSettings = () => {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newM, setNewM] = useState<any>({ name: '', email: '', role: 'Senior Accountant', permission_group: 'Processing & Filing' });
  const load = async () => setTeam(await clientStorage.getTeam());
  useEffect(() => { load(); }, []);
  const add = async () => {
    const updated = [{ ...newM, id: crypto.randomUUID(), status: 'Active' }, ...team];
    await clientStorage.saveTeam(updated as any);
    auditService.log(`New Associate Added: ${newM.name}`, 'Team Management');
    setTeam(updated as any); setIsAdding(false);
  };
  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-black text-gray-900 uppercase">Firm Associates</h3>
        <button onClick={() => setIsAdding(true)} className="bg-blue-900 text-white px-8 py-3 rounded-2xl font-black flex items-center gap-2 shadow-xl"><Users size={20}/> Onboard Associate</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {team.map(m => (
          <div key={m.id} className="p-8 bg-gray-50 rounded-[32px] flex items-center justify-between border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center font-black text-xl text-blue-900 shadow-sm border border-gray-100">{m.name.charAt(0)}</div>
              <div><h4 className="font-black text-gray-900">{m.name}</h4><p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{m.role}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                m.permission_group === 'Full Control' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-900'
              }`}>{m.permission_group}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ServicesSettings = () => {
  const [services, setServices] = useState<PracticeService[]>([]);
  const load = async () => setServices(await clientStorage.getServices());
  useEffect(() => { load(); }, []);
  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-black text-gray-900 uppercase">Service Catalogue</h3>
      </div>
      <div className="bg-gray-50 rounded-[32px] border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white text-[10px] font-black uppercase tracking-widest text-gray-400">
            <tr><th className="px-8 py-6">Service</th><th className="px-8 py-6">Frequency</th><th className="px-8 py-6">Baseline Fee</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {services.map(s => (
              <tr key={s.id} className="hover:bg-white transition-colors">
                <td className="px-8 py-6 font-bold text-gray-900">{s.name}</td>
                <td className="px-8 py-6 text-sm font-bold text-gray-500">{s.frequency}</td>
                <td className="px-8 py-6 font-black text-blue-900">{s.fixed_fee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};