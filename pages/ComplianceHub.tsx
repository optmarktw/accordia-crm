
import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Gavel, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  Filter,
  Search,
  Building,
  User,
  Activity,
  Calendar,
  Zap,
  MoreVertical,
  ExternalLink,
  ChevronRight,
  FileWarning,
  BadgeAlert,
  Dna,
  Server,
  Lock,
  Terminal,
  Cpu,
  Globe,
  X,
  RefreshCcw,
  CheckCircle
} from 'lucide-react';
import { clientStorage } from '../services/clientStorage';
import { auditService } from '../services/auditService';
import { hmrcService, SubmissionStep } from '../services/hmrcService';
import { BusinessClient, IndividualClient, FilingRecord, FilingStatus } from '../types';

export const ComplianceHub: React.FC = () => {
  const [clients, setClients] = useState<(BusinessClient | IndividualClient)[]>([]);
  const [filings, setFilings] = useState<FilingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'statutory' | 'aml' | 'governance'>('statutory');

  // Submission State
  const [activeSubmission, setActiveSubmission] = useState<FilingRecord | null>(null);
  const [submissionSteps, setSubmissionSteps] = useState<SubmissionStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [isSubmissionComplete, setIsSubmissionComplete] = useState(false);
  const [correlationId, setCorrelationId] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const loadData = async () => {
    setIsLoading(true);
    const [biz, ind] = await Promise.all([
      clientStorage.getBusinessClients(),
      clientStorage.getIndividualClients()
    ]);
    const allClients = [...biz, ...ind];
    setClients(allClients);

    const mockFilings: FilingRecord[] = allClients.flatMap((c, i) => {
      const name = 'company_name' in c ? c.company_name : `${c.first_name} ${c.last_name}`;
      return [
        {
          id: `f-${c.id}-1`,
          clientId: c.id,
          clientName: name,
          type: 'VAT' as const,
          periodEnd: '2024-03-31',
          deadline: '2024-05-07',
          status: (i % 5 === 0 ? 'review' : i % 3 === 0 ? 'filed' : 'draft') as FilingStatus,
          assignedTo: 'Abubakar Hussein',
          riskLevel: (i % 10 === 0 ? 'high' : 'low') as any
        }
      ];
    });
    setFilings(mockFilings);
    setIsLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [submissionSteps, currentStepIdx]);

  const startHMRCSubmission = (filing: FilingRecord) => {
    setActiveSubmission(filing);
    setSubmissionSteps(hmrcService.getSubmissionSteps());
    setCurrentStepIdx(0);
    setIsSubmissionComplete(false);
    setCorrelationId('');
    processNextStep(0);
  };

  const processNextStep = async (idx: number) => {
    if (idx >= 5) {
      const cid = await hmrcService.simulateSubmission(activeSubmission!.type, activeSubmission!.clientName);
      setCorrelationId(cid);
      setIsSubmissionComplete(true);
      auditService.log(`HMRC Submission Success: ${activeSubmission?.clientName}`, `Type: ${activeSubmission?.type}`);
      return;
    }

    setSubmissionSteps(prev => prev.map((s, i) => 
      i === idx ? { ...s, status: 'processing' } : s
    ));

    await new Promise(r => setTimeout(r, 1500)); // Simulated network latency

    setSubmissionSteps(prev => prev.map((s, i) => 
      i === idx ? { ...s, status: 'success' } : s
    ));

    setCurrentStepIdx(idx + 1);
    processNextStep(idx + 1);
  };

  const getStatusStyle = (status: FilingStatus) => {
    switch (status) {
      case 'filed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'review': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'draft': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'not_started': return 'bg-gray-50 text-gray-400 border-gray-100';
      default: return 'bg-purple-50 text-purple-600 border-purple-100';
    }
  };

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700 bg-gray-50/30 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-red-900 rounded-[24px] flex items-center justify-center text-white shadow-2xl">
            <Gavel size={32} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Compliance Hub</h2>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Statutory Governance • Filing Cycles • Risk Monitoring</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white p-1 rounded-2xl border border-gray-200 flex gap-1 shadow-sm">
            {['statutory', 'aml', 'governance'].map((tab: any) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTab === tab ? 'bg-red-900 text-white shadow-lg shadow-red-900/20' : 'text-gray-400 hover:text-gray-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {activeTab === 'statutory' && (
          <div className="lg:col-span-12 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-[48px] border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-10 border-b border-gray-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-4">
                   <h3 className="text-2xl font-black text-gray-900 tracking-tight">Filing Pipeline</h3>
                </div>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/>
                  <input placeholder="Search entities..." className="pl-12 pr-6 py-3 bg-gray-50 rounded-2xl text-xs font-bold w-64 outline-none border border-transparent focus:border-red-900/10"/>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                    <tr>
                      <th className="px-10 py-6">Engagement Entity</th>
                      <th className="px-10 py-6">Submission Type</th>
                      <th className="px-10 py-6">Statutory Deadline</th>
                      <th className="px-10 py-6">Current Lifecycle</th>
                      <th className="px-10 py-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filings.map(f => (
                      <tr key={f.id} className="hover:bg-gray-50/30 transition-all group">
                        <td className="px-10 py-8">
                           <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-red-900 group-hover:text-white transition-all shadow-sm">
                               {f.type === 'VAT' ? <BadgeAlert size={20}/> : <Building size={20}/>}
                             </div>
                             <div>
                               <p className="font-black text-gray-900">{f.clientName}</p>
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Period: {f.periodEnd}</p>
                             </div>
                           </div>
                        </td>
                        <td className="px-10 py-8">
                           <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-lg">{f.type}</span>
                        </td>
                        <td className="px-10 py-8">
                           <div className="flex items-center gap-2">
                             <Clock size={14} className="text-gray-300"/>
                             <p className="text-xs font-mono font-black text-gray-600 uppercase">{f.deadline}</p>
                           </div>
                        </td>
                        <td className="px-10 py-8">
                           <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(f.status)}`}>
                             {f.status.replace('_', ' ')}
                           </span>
                        </td>
                        <td className="px-10 py-8 text-right">
                           {f.status === 'review' ? (
                             <button 
                              onClick={() => startHMRCSubmission(f)}
                              className="bg-blue-900 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-blue-800 transition-all flex items-center gap-2"
                             >
                                <Globe size={14}/> Submit to HMRC
                             </button>
                           ) : (
                             <button className="p-3 bg-gray-50 text-gray-400 hover:text-red-900 rounded-xl transition-all shadow-sm">
                               <ArrowRight size={20}/>
                             </button>
                           )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* HMRC Live Submission Modal */}
      {activeSubmission && (
        <div className="fixed inset-0 z-[100] bg-gray-950/40 backdrop-blur-2xl flex items-center justify-center p-8 animate-in fade-in duration-500">
           <div className="bg-[#0A0D14] text-white rounded-[56px] w-full max-w-6xl h-full max-h-[90vh] shadow-2xl overflow-hidden flex flex-col border border-white/5 animate-in zoom-in-95">
              
              <div className="p-10 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-blue-600 rounded-[24px] flex items-center justify-center text-white shadow-2xl shadow-blue-600/20">
                    <Globe size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight uppercase tracking-widest">HMRC MTD Handshake</h3>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mt-1">
                      Direct API Connection • {activeSubmission.clientName}
                    </p>
                  </div>
                </div>
                {!isSubmissionComplete ? (
                   <div className="flex items-center gap-3 px-6 py-3 bg-white/5 rounded-full border border-white/10">
                     <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Secure Live Uplink Active</span>
                   </div>
                ) : (
                  <button onClick={() => setActiveSubmission(null)} className="p-4 text-white/40 hover:text-white transition-colors">
                    <X size={32} />
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-hidden flex">
                {/* Visual Protocol Handshake */}
                <div className="w-[45%] border-r border-white/5 p-12 space-y-12">
                   <div className="space-y-8">
                     {submissionSteps.map((step, i) => (
                       <div key={step.id} className="flex items-center gap-6 transition-all">
                          <div className={`
                            w-12 h-12 rounded-[18px] flex items-center justify-center transition-all duration-500
                            ${step.status === 'success' ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 
                              step.status === 'processing' ? 'bg-blue-600 text-white animate-pulse' : 'bg-white/5 text-white/20 border border-white/5'}
                          `}>
                             {step.status === 'success' ? <CheckCircle2 size={24}/> : 
                              step.status === 'processing' ? <Cpu size={24}/> : <Clock size={24}/>}
                          </div>
                          <div className="flex-1">
                            <p className={`font-black text-xs uppercase tracking-widest ${step.status === 'pending' ? 'text-white/20' : 'text-white'}`}>
                              {step.label}
                            </p>
                            <div className="h-1.5 w-full bg-white/5 rounded-full mt-2 overflow-hidden">
                               <div 
                                className={`h-full transition-all duration-1000 ${step.status === 'success' ? 'w-full bg-emerald-500' : 
                                  step.status === 'processing' ? 'w-1/2 bg-blue-500 animate-[loading_2s_ease-in-out_infinite]' : 'w-0'}`} 
                               />
                            </div>
                          </div>
                       </div>
                     ))}
                   </div>

                   {isSubmissionComplete && (
                     <div className="p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-[32px] animate-in slide-in-from-bottom-4 duration-700">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="p-3 bg-emerald-500 rounded-2xl text-white">
                            <ShieldCheck size={24}/>
                          </div>
                          <p className="font-black uppercase tracking-widest text-emerald-400">Statutory Receipt Received</p>
                        </div>
                        <p className="text-[10px] font-black text-emerald-400/60 uppercase tracking-widest mb-1">Correlation ID:</p>
                        <p className="font-mono text-sm font-black text-white">{correlationId}</p>
                     </div>
                   )}
                </div>

                {/* API Logs Terminal */}
                <div className="flex-1 bg-black/40 p-12 font-mono flex flex-col relative overflow-hidden">
                   <div className="absolute top-4 right-8 flex gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500/30" />
                      <div className="w-2 h-2 rounded-full bg-amber-500/30" />
                      <div className="w-2 h-2 rounded-full bg-emerald-500/30" />
                   </div>
                   <div className="flex-1 overflow-y-auto space-y-4 text-xs scrollbar-hide">
                      <p className="text-white/40 font-black tracking-widest uppercase mb-4 text-[10px]">Accordia Regulatory Link v1.0.4</p>
                      {submissionSteps.map((step, i) => (
                        step.status !== 'pending' && step.log.map((logLine, j) => (
                          <div key={`${i}-${j}`} className="flex gap-4 animate-in fade-in slide-in-from-left-2 duration-300">
                             <span className="text-white/20">[{new Date().toLocaleTimeString()}]</span>
                             <span className={step.status === 'success' ? 'text-emerald-400' : 'text-blue-400'}>
                                {step.status === 'success' ? '✓' : '>'} {logLine}
                             </span>
                          </div>
                        ))
                      ))}
                      {isSubmissionComplete && (
                         <div className="pt-6 space-y-2">
                           <p className="text-white">HTTP/1.1 201 Created</p>
                           <p className="text-white">Content-Type: application/json; charset=utf-8</p>
                           <p className="text-emerald-400 font-black">Submission archived to statutory ledger successfully.</p>
                         </div>
                      )}
                      <div ref={terminalEndRef} />
                   </div>
                   
                   {isSubmissionComplete && (
                     <div className="pt-8 flex justify-end">
                       <button 
                        onClick={() => setActiveSubmission(null)}
                        className="bg-white text-gray-900 px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl hover:scale-105 transition-all"
                       >
                         Close Terminal
                       </button>
                     </div>
                   )}
                </div>
              </div>
           </div>
        </div>
      )}

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};
