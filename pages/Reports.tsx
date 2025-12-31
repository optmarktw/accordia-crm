
import React, { useState, useEffect } from 'react';
import { 
  BarChart3, TrendingUp, PieChart, FileDown, 
  Calendar, ArrowUpRight, Target, Sparkles,
  Zap, Download, Filter, ChevronRight, Activity,
  Database
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { clientStorage } from '../services/clientStorage';

export const Reports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      const biz = await clientStorage.getBusinessClients();
      const ind = await clientStorage.getIndividualClients();
      const tasks = await clientStorage.getTasks();
      
      // Mock performance data for visualization
      const revenueData = [
        { month: 'Jan', revenue: 4500, target: 4000 },
        { month: 'Feb', revenue: 5200, target: 4000 },
        { month: 'Mar', revenue: 4800, target: 4000 },
        { month: 'Apr', revenue: 6100, target: 5000 },
        { month: 'May', revenue: 5900, target: 5000 },
        { month: 'Jun', revenue: 7200, target: 5000 },
      ];

      setData({
        revenueData,
        stats: {
          clientGrowth: '+12%',
          mrr: '£8.4k',
          efficiency: '94%',
          churn: '0.5%'
        }
      });
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center space-y-4">
      <Zap size={48} className="text-blue-900 animate-pulse" />
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Compiling Statutory Analytics...</p>
    </div>
  );

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700 bg-gray-50/50">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Executive Insights</h2>
          <p className="text-gray-500 font-medium mt-1">Practice financial performance and operational health metrics.</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-white border border-gray-200 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-gray-50 transition-all shadow-sm">
            <Filter size={16} /> Filter Date
          </button>
          <button className="bg-blue-900 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-2xl hover:scale-105 transition-all">
            <FileDown size={16} /> Export Board Pack
          </button>
        </div>
      </div>

      {/* AI Intelligence Summary */}
      <div className="bg-gray-900 rounded-[48px] p-12 text-white shadow-2xl relative overflow-hidden group">
        <Sparkles size={200} className="absolute -top-20 -right-20 opacity-5 group-hover:scale-110 transition-transform duration-1000" />
        <div className="max-w-4xl relative z-10 space-y-6">
          <div className="flex items-center gap-3 text-blue-400">
            <Zap size={24} />
            <span className="text-xs font-black uppercase tracking-widest">AI Practice Summary • Gemini 3 Pro</span>
          </div>
          <h3 className="text-3xl font-black tracking-tight leading-tight">
            The practice is seeing a <span className="text-blue-400">22% surge</span> in corporate engagement. 
            Operational efficiency remains high at 94%, however, Q4 capacity planning is recommended to maintain SLA standards.
          </h3>
          <div className="flex gap-8 pt-4">
            <div><p className="text-[10px] font-black text-blue-300 uppercase tracking-widest opacity-60">Forecasted ARR</p><p className="text-2xl font-black mt-1">£102,400</p></div>
            <div><p className="text-[10px] font-black text-blue-300 uppercase tracking-widest opacity-60">Filing Success</p><p className="text-2xl font-black mt-1">99.8%</p></div>
            <div><p className="text-[10px] font-black text-blue-300 uppercase tracking-widest opacity-60">Resource Utilisation</p><p className="text-2xl font-black mt-1">82%</p></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-12 rounded-[48px] border border-gray-100 shadow-sm flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Practice Revenue Growth</h4>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Monthly Recurring vs Performance Targets</p>
            </div>
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl"><TrendingUp size={24}/></div>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenueData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }}
                  cursor={{ stroke: '#1e3a8a', strokeWidth: 2 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#1e3a8a" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="target" stroke="#94a3b8" strokeWidth={2} strokeDasharray="8 8" fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Operational Heatmap Side */}
        <div className="bg-white p-12 rounded-[48px] border border-gray-100 shadow-sm space-y-8">
          <div className="flex items-center gap-4 mb-4">
             <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-900 shadow-sm"><Activity size={24}/></div>
             <div>
                <h4 className="font-black text-gray-900 uppercase tracking-widest text-xs">Statutory Velocity</h4>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Average Filing speed</p>
             </div>
          </div>
          
          <div className="space-y-6">
            {[
              { label: 'VAT Submissions', value: 98, color: 'bg-emerald-500' },
              { label: 'CT600 Processing', value: 85, color: 'bg-blue-500' },
              { label: 'Self Assessments', value: 72, color: 'bg-amber-500' },
              { label: 'Payroll RTIs', value: 100, color: 'bg-purple-500' }
            ].map((stat, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-gray-400">{stat.label}</span>
                  <span className="text-gray-900">{stat.value}% Optimal</span>
                </div>
                <div className="h-2 bg-gray-50 rounded-full overflow-hidden">
                  <div className={`h-full ${stat.color} transition-all duration-1000`} style={{ width: `${stat.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-gray-50">
             <div className="flex items-center justify-between p-6 bg-blue-50 rounded-[32px] border border-blue-100">
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest">Team Utilization</p>
                 <p className="text-2xl font-black text-blue-900">82.4%</p>
               </div>
               <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-900 shadow-sm"><Target size={24}/></div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};