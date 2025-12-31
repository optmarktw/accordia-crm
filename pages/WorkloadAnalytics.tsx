
import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  Users, 
  User,
  Calendar, 
  Filter, 
  ChevronRight, 
  ArrowUpRight,
  Clock,
  Briefcase,
  AlertCircle,
  BarChart2,
  PieChart as PieChartIcon,
  Zap,
  Sparkles,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  X,
  Loader2,
  Flame
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { clientStorage } from '../services/clientStorage';
import { workloadIntelligenceService, RebalanceSuggestion } from '../services/workloadIntelligenceService';
import { auditService } from '../services/auditService';
import { CATEGORY_COLORS, CATEGORY_DESCRIPTIONS } from '../constants';
import { TeamMember, Task } from '../types';

export const WorkloadAnalytics: React.FC = () => {
  const [data, setData] = useState({ business: [] as any[], individual: [] as any[] });
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState<RebalanceSuggestion[]>([]);
  const [showAIModal, setShowAIModal] = useState(false);

  const load = async () => {
    setIsLoading(true);
    const [biz, ind, t, m] = await Promise.all([
      clientStorage.getBusinessClients(),
      clientStorage.getIndividualClients(),
      clientStorage.getTasks(),
      clientStorage.getTeam()
    ]);
    setData({ business: biz, individual: ind });
    setTasks(t);
    setTeam(m);
    setIsLoading(false);
  };

  useEffect(() => { load(); }, []);

  const workloadStats = useMemo(() => {
    const bizCount = data.business.length;
    const indCount = data.individual.length;
    const total = bizCount + indCount;

    const distribution = [
      { name: 'Category A', value: Math.floor(total * 0.2), color: CATEGORY_COLORS.A },
      { name: 'Category B', value: Math.floor(total * 0.3), color: CATEGORY_COLORS.B },
      { name: 'Category C', value: Math.floor(total * 0.15), color: CATEGORY_COLORS.C },
      { name: 'Category D', value: Math.floor(total * 0.35), color: CATEGORY_COLORS.D },
    ];

    return { total, bizCount, indCount, distribution };
  }, [data]);

  const handleAIRebalance = async () => {
    setIsAnalyzing(true);
    setShowAIModal(true);
    try {
      const result = await workloadIntelligenceService.analyzeAndRebalance(tasks, team);
      setSuggestions(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applySuggestions = async () => {
    for (const s of suggestions) {
      const task = tasks.find(t => t.id === s.taskId);
      if (task) {
        await clientStorage.saveTask({ ...task, assignedToId: s.toMemberId });
      }
    }
    auditService.log(`AI Workload Optimization Applied`, `${suggestions.length} reassignments completed.`);
    setShowAIModal(false);
    load();
  };

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700 bg-gray-50/30 min-h-screen">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Practice Capacity</h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Real-time resource utilization and AI workload optimization.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleAIRebalance}
            className="bg-blue-900 text-white px-8 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-2xl hover:scale-105 transition-all"
          >
            <Zap size={18} /> AI Rebalance Pipeline
          </button>
          <button className="flex items-center gap-2 px-6 py-4 bg-white border border-gray-200 rounded-[24px] text-xs font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <Filter size={16} /> Filter Periods
          </button>
        </div>
      </div>

      {/* Main Capacity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          {/* Team Capacity Heatmap */}
          <div className="bg-white p-12 rounded-[48px] border border-gray-100 shadow-sm space-y-10">
            <div className="flex items-center justify-between">
               <h3 className="text-2xl font-black text-gray-900 tracking-tight">Team Load Heatmap</h3>
               <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Live Stress Indicators</span>
            </div>
            
            <div className="space-y-8">
              {team.map(member => {
                const memberTasks = tasks.filter(t => t.assignedToId === member.id && t.status !== 'completed');
                const loadPercentage = Math.min(100, (memberTasks.length / (member.historical_velocity || 5)) * 100);
                
                return (
                  <div key={member.id} className="space-y-3 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-gray-900 text-white rounded-[18px] flex items-center justify-center font-black text-xs shadow-lg">
                           {member.name.charAt(0)}
                         </div>
                         <div>
                           <p className="font-black text-gray-900">{member.name}</p>
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{member.role}</p>
                         </div>
                      </div>
                      <div className="text-right">
                         <p className="text-xs font-black text-gray-900">{memberTasks.length} Active Jobs</p>
                         <p className={`text-[10px] font-black uppercase tracking-widest ${loadPercentage > 85 ? 'text-red-500' : 'text-emerald-500'}`}>
                           {loadPercentage > 85 ? 'Critical Load' : 'Optimal Bandwidth'}
                         </p>
                      </div>
                    </div>
                    <div className="h-3 w-full bg-gray-50 rounded-full overflow-hidden border border-gray-100 p-0.5">
                       <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          loadPercentage > 85 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]' : 
                          loadPercentage > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${loadPercentage}%` }}
                       />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white p-12 rounded-[48px] border border-gray-100 shadow-sm min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h4 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Statutory Distribution</h4>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Resource allocation by UK Filing Cycle</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-900 rounded-2xl"><BarChart2 size={24} /></div>
            </div>

            <div className="flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workloadStats.distribution} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 800 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 800 }} />
                  <Tooltip 
                    cursor={{ fill: '#f9fafb' }}
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '20px' }}
                  />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={80}>
                    {workloadStats.distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-12">
          {/* Segment Analysis */}
          <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm flex flex-col items-center">
             <h4 className="text-lg font-black text-gray-900 mb-8 w-full uppercase tracking-widest text-xs text-center">Portfolio Mix</h4>
             <div className="h-[250px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Business', value: workloadStats.bizCount },
                        { name: 'Individual', value: workloadStats.indCount }
                      ]}
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={10}
                      dataKey="value"
                      stroke="none"
                    >
                      <Cell fill="#1e3a8a" />
                      <Cell fill="#3b82f6" />
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  </PieChart>
               </ResponsiveContainer>
             </div>
             <div className="flex gap-12 mt-8">
                <div className="text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Corporate</p>
                  <p className="text-2xl font-black text-blue-900">{Math.round((workloadStats.bizCount / workloadStats.total) * 100)}%</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Personal</p>
                  <p className="text-2xl font-black text-blue-400">{Math.round((workloadStats.indCount / workloadStats.total) * 100)}%</p>
                </div>
             </div>
          </div>

          {/* AI Productivity Card */}
          <div className="bg-blue-900 p-10 rounded-[48px] shadow-2xl text-white space-y-8 relative overflow-hidden group">
             <TrendingUp size={250} className="absolute -top-10 -right-10 opacity-5 group-hover:scale-110 transition-transform duration-1000" />
             <div className="relative z-10 space-y-6">
               <div className="w-16 h-16 bg-blue-500 rounded-[24px] flex items-center justify-center shadow-xl">
                 <Zap size={32} />
               </div>
               <h5 className="text-2xl font-black tracking-tighter uppercase tracking-widest">Velocity Insight</h5>
               <p className="text-blue-100 text-sm font-medium leading-relaxed opacity-80">
                 Practice throughput has increased by **14.2%** compared to the same period in the previous UK Tax Year. AI automation is saving ~8.5 hours per associate/week.
               </p>
             </div>
             <button className="w-full py-5 bg-white text-gray-900 rounded-[24px] font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
               Deep Performance Audit
             </button>
          </div>
          
          {/* Practice Capacity Warning */}
          <div className="bg-red-50 p-8 rounded-[40px] border border-red-100 space-y-4">
             <div className="flex items-center gap-3 text-red-600">
               <Flame size={20} />
               <span className="text-[10px] font-black uppercase tracking-widest">Burnout Warning</span>
             </div>
             <p className="text-xs text-red-900 font-bold leading-relaxed">
               3 associates are currently operating at &gt;90% capacity. Regulatory submission quality may be impacted if no rebalancing occurs within 72 hours.
             </p>
          </div>
        </div>
      </div>

      {/* AI Rebalance Simulation Modal */}
      {showAIModal && (
        <div className="fixed inset-0 z-[100] bg-gray-900/40 backdrop-blur-2xl flex items-center justify-center p-8 animate-in fade-in duration-500">
          <div className="bg-white rounded-[56px] w-full max-w-5xl h-full max-h-[85vh] shadow-2xl overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95">
            <div className="p-10 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-blue-900 rounded-[24px] flex items-center justify-center text-white shadow-2xl shadow-blue-900/20">
                  <Zap size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tight uppercase tracking-widest text-gray-900">AI Workload Rebalancer</h3>
                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mt-1">Gemini 3 Pro • Capacity Optimization Logic</p>
                </div>
              </div>
              <button onClick={() => setShowAIModal(false)} className="p-4 text-gray-300 hover:text-gray-900 transition-colors">
                <X size={32} />
              </button>
            </div>

            <div className="flex-1 overflow-hidden flex">
              <div className="flex-1 overflow-y-auto p-12 space-y-8">
                {isAnalyzing ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-8">
                     <div className="relative">
                        <Loader2 className="animate-spin text-blue-900" size={64} />
                        <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-400" size={24} />
                     </div>
                     <div className="text-center space-y-2">
                        <p className="text-xl font-black text-gray-900 uppercase tracking-widest">Analyzing Practice Velocity...</p>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Calculating stress points and cross-referencing deadlines</p>
                     </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 bg-blue-50 p-6 rounded-[32px] border border-blue-100">
                       <ShieldCheck className="text-blue-900" size={24} />
                       <p className="text-sm font-bold text-blue-900">
                         AI has identified **{suggestions.length}** rebalancing opportunities to mitigate burnout risk for the upcoming VAT cycle.
                       </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {suggestions.map((s, i) => (
                        <div key={i} className="bg-gray-50 border border-gray-100 p-8 rounded-[32px] flex items-center gap-8 animate-in slide-in-from-right-4 transition-all hover:bg-white hover:shadow-xl group">
                           <div className="w-12 h-12 bg-blue-900 text-white rounded-[18px] flex items-center justify-center text-xs font-black shadow-lg">
                             {team.find(m => m.id === s.fromMemberId)?.name.charAt(0)}
                           </div>
                           <div className="flex-1">
                             <h4 className="font-black text-gray-900 text-sm uppercase">{s.taskTitle}</h4>
                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{s.reason}</p>
                           </div>
                           <ArrowRight className="text-gray-300 group-hover:text-blue-900 transition-colors" size={24} />
                           <div className="w-12 h-12 bg-emerald-500 text-white rounded-[18px] flex items-center justify-center text-xs font-black shadow-lg">
                             {team.find(m => m.id === s.toMemberId)?.name.charAt(0)}
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-10 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
               <div className="flex items-center gap-4">
                 <div className="p-3 bg-white rounded-xl shadow-sm"><RefreshCw size={20} className="text-gray-400" /></div>
                 <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Strategy Stability</p>
                   <p className="text-xs font-black text-gray-900">High Confidence (94%)</p>
                 </div>
               </div>
               <div className="flex gap-4">
                 <button 
                  onClick={() => setShowAIModal(false)}
                  className="px-8 py-4 bg-white border border-gray-200 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-500 hover:bg-gray-50 transition-all"
                 >
                   Discard Plan
                 </button>
                 <button 
                  onClick={applySuggestions}
                  disabled={isAnalyzing || suggestions.length === 0}
                  className="px-12 py-4 bg-blue-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl hover:scale-105 transition-all flex items-center gap-3 disabled:opacity-50"
                 >
                   <CheckCircle size={16} /> Authorize Rebalancing
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};