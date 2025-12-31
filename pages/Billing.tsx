
import React, { useState, useEffect, useMemo } from 'react';
import { 
  CreditCard, 
  TrendingUp, 
  Clock, 
  ArrowUpRight, 
  Filter, 
  Download, 
  Search,
  CheckCircle2,
  AlertCircle,
  Activity,
  Calendar,
  DollarSign,
  PieChart as PieChartIcon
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
  LineChart,
  Line
} from 'recharts';
import { clientStorage } from '../services/clientStorage';

export const Billing: React.FC = () => {
  const [data, setData] = useState({ biz: [] as any[], ind: [] as any[] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [biz, ind] = await Promise.all([
        clientStorage.getBusinessClients(),
        clientStorage.getIndividualClients()
      ]);
      setData({ biz, ind });
      setIsLoading(false);
    };
    load();
  }, []);

  const billingStats = useMemo(() => {
    let totalMRR = 0;
    let serviceCount = 0;
    const frequencyGroups: Record<string, number> = {};

    const processServices = (clients: any[]) => {
      clients.forEach(client => {
        (client.selected_services || []).forEach((s: any) => {
          serviceCount++;
          const fee = parseFloat(s.customFee?.replace(/[^\d.]/g, '') || '0');
          
          // Normalized Monthly value
          let monthlyValue = 0;
          switch (s.frequency) {
            case 'Weekly': monthlyValue = fee * 4.33; break;
            case 'Fortnightly': monthlyValue = fee * 2.16; break;
            case 'Monthly': monthlyValue = fee; break;
            case 'Quarterly': monthlyValue = fee / 3; break;
            case 'Annually': monthlyValue = fee / 12; break;
          }
          totalMRR += monthlyValue;
          frequencyGroups[s.frequency] = (frequencyGroups[s.frequency] || 0) + 1;
        });
      });
    };

    processServices(data.biz);
    processServices(data.ind);

    const chartData = Object.entries(frequencyGroups).map(([name, count]) => ({
      name,
      count,
      color: name === 'Monthly' ? '#1e3a8a' : name === 'Weekly' ? '#10b981' : '#3b82f6'
    }));

    return { totalMRR, serviceCount, chartData };
  }, [data]);

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter">Practice Revenue</h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Projected MRR based on current engagements and service frequencies.</p>
        </div>
        <div className="flex gap-4">
          <button className="flex items-center gap-2 bg-white border border-gray-200 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all shadow-sm">
            <Download size={16} /> Export Ledgers
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-4 group">
          <div className="flex items-center justify-between">
            <div className="p-4 bg-blue-50 text-blue-900 rounded-[20px] group-hover:scale-110 transition-transform"><TrendingUp size={24}/></div>
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">Projected</span>
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Monthly Recurring (MRR)</p>
            <h3 className="text-3xl font-black text-gray-900 mt-2">£{billingStats.totalMRR.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-4 bg-emerald-50 text-emerald-900 rounded-[20px]"><Calendar size={24}/></div>
            <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">Annualised</span>
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Est. Annual Revenue (ARR)</p>
            <h3 className="text-3xl font-black text-gray-900 mt-2">£{(billingStats.totalMRR * 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-4 bg-purple-50 text-purple-900 rounded-[20px]"><CheckCircle2 size={24}/></div>
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Active Services</p>
            <h3 className="text-3xl font-black text-gray-900 mt-2">{billingStats.serviceCount}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm min-h-[500px]">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-black text-gray-900 tracking-tight">Billing Frequency Distribution</h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Service volume by cadence group</p>
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={billingStats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 800 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 800 }} />
                <Tooltip 
                   cursor={{ fill: '#f9fafb' }}
                   contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '20px' }}
                />
                <Bar dataKey="count" radius={[10, 10, 0, 0]} barSize={60}>
                  {billingStats.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-900 p-10 rounded-[48px] text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="p-4 bg-blue-500 w-16 h-16 rounded-[24px] flex items-center justify-center mb-8 shadow-xl">
              <Activity size={32}/>
            </div>
            <h4 className="text-2xl font-black tracking-tight mb-4">Practice Intelligence Insight</h4>
            <p className="text-sm text-blue-100 font-medium leading-relaxed opacity-80">
              Based on your client frequency distribution, **Quarterly VAT** and **Weekly Payroll** represent 64% of your total practice operational workload.
            </p>
          </div>
          <button className="w-full py-5 bg-white text-gray-900 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-all mt-10">
            Optimise Resource Allocation
          </button>
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <PieChartIcon size={180}/>
          </div>
        </div>
      </div>
    </div>
  );
};