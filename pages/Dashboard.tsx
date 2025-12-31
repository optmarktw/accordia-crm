

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, Clock, CheckCircle, AlertCircle, TrendingUp, Zap, Loader2, Activity,
  ArrowUpRight, Building, ShieldCheck, History, MoreVertical, Search,
  Calendar, ChevronRight, PieChart as PieChartIcon, Flame, Sparkles, ExternalLink,
  Target, BarChart2, ShieldAlert, RefreshCcw
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts';
import { auditService } from '../services/auditService.ts';
import { usePractice } from '../contexts/PracticeContext.tsx';
import { aiService } from '../services/aiService.ts';

export const Dashboard: React.FC = () => {
  const { businessClients, individualClients, tasks, team, isLoading, refreshAll } = usePractice();
  const [briefing, setBriefing] = useState<{text: string, sources: any[]}>({ text: '', sources: [] });
  const [isBriefingLoading, setIsBriefingLoading] = useState(true);

  useEffect(() => {
    const fetchBriefing = async () => {
      setIsBriefingLoading(true);
      const data = await aiService.getDailyBriefing();
      setBriefing(data);
      setIsBriefingLoading(false);
    };
    fetchBriefing();
  }, []);

  const stats = useMemo(() => [
    { label: 'Active Pipeline', value: tasks.filter(t => t.status !== 'completed').length },
    { label: 'Overdue Filings', value: tasks.filter(t => t.status === 'overdue' || (t.status !== 'completed' && new Date(t.dueDate) < new Date())).length },
    { label: 'Corporate Entities', value: businessClients.length },
    { label: 'Completed Jobs', value: tasks.filter(t => t.status === 'completed').length },
  ], [businessClients, tasks]);

  const bottleneckTasks = useMemo(() => tasks
    .filter(t => t.status === 'review')
    .slice(0, 3), [tasks]);

  const riskAssessment = useMemo(() => {
    const totalActive = tasks.filter(t => t.status !== 'completed').length;
    const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;
    return totalActive > 0 ? Math.round((highPriority / totalActive) * 100) : 0;
  }, [tasks]);

  return (
    <div className="space-y-16 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-gray-500 mt-1">A real-time overview of your practice's performance.</p>
        </div>
        <button onClick={refreshAll} className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-full text-xs font-bold shadow-sm hover:bg-gray-50 transition-all">
          <RefreshCcw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh Stats
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-sm font-bold text-gray-500">{stat.label}</p>
            <h3 className="text-5xl font-bold text-gray-900 mt-2 tracking-tighter">{isLoading ? '...' : stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Engagement Velocity</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={[
                 { name: 'Q1', value: 45 }, { name: 'Q2', value: 72 },
                 { name: 'Q3', value: 65 }, { name: 'Q4', value: 90 },
               ]}>
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #EAEAEA', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }} />
                  <Area type="monotone" dataKey="value" stroke="#1A1A1A" strokeWidth={2.5} fillOpacity={1} fill="url(#colorVal)" />
               </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Review Bottlenecks</h3>
          <div className="space-y-4">
            {bottleneckTasks.length === 0 ? (
              <div className="py-10 text-center text-gray-400 space-y-2">
                 <CheckCircle size={32} className="mx-auto" />
                 <p className="text-xs font-bold">No backlog</p>
              </div>
            ) : (
              bottleneckTasks.map(t => (
                <div key={t.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200/80 hover:bg-gray-100 transition-all cursor-pointer">
                   <p className="font-bold text-gray-900 text-sm truncate">{t.title}</p>
                   <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] font-bold text-gray-400">{t.dueDate}</span>
                      <span className="px-2 py-0.5 bg-black text-white rounded text-[8px] font-bold">Review</span>
                   </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-black text-white p-12 rounded-2xl shadow-lg relative overflow-hidden group">
        <Sparkles size={120} className="absolute -top-8 -right-8 opacity-10 group-hover:opacity-20 transition-opacity duration-500" />
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <Zap size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">AI Regulatory Feed</span>
          </div>
          {isBriefingLoading ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-4 bg-white/10 rounded w-3/4" />
              <div className="h-4 bg-white/10 rounded w-1/2" />
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xl font-medium leading-relaxed">
                "{briefing.text}"
              </p>
              {briefing.sources.length > 0 && (
                <div className="flex gap-4 pt-2">
                  {briefing.sources.slice(0, 2).map((s: any, idx: number) => (
                    <a key={idx} href={s.web?.uri} target="_blank" rel="noopener" className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase hover:text-white transition-colors">
                      <ExternalLink size={12} /> {s.web?.title || 'Gov.uk Source'}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};