
import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Map as MapIcon, 
  ShieldAlert, 
  AlertTriangle, 
  Info, 
  Users, 
  TrendingUp, 
  ArrowRight,
  Zap,
  Loader2,
  X,
  FileText,
  BadgeAlert,
  ChevronRight
} from 'lucide-react';
import { UKMap } from '../components/UKMap';
import { legislativeRiskService, RegionalRisk } from '../services/legislativeRiskService';
import { clientStorage } from '../services/clientStorage';

export const RegionalAnalytics: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<string | null>('Scotland');
  const [analysis, setAnalysis] = useState<RegionalRisk | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [clientDistribution, setClientDistribution] = useState<Record<string, number>>({
    'Scotland': 12,
    'London': 45,
    'South East': 28,
    'Midlands': 15,
    'North West': 8,
    'Wales': 5,
    'Northern Ireland': 3
  });

  const fetchAnalysis = async (region: string) => {
    setIsLoading(true);
    try {
      const result = await legislativeRiskService.getRegionalAnalysis(region);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedRegion) fetchAnalysis(selectedRegion);
  }, [selectedRegion]);

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700 bg-gray-50/30 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-900 rounded-[24px] flex items-center justify-center text-white shadow-2xl">
            <Globe size={32} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Regional Exposure</h2>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">UK Legislative Risk Map • Portfolio Concentration</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-full border border-gray-100 shadow-sm">
          <div className="w-3 h-3 bg-red-800 rounded-full animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Live Regulatory Feed: Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 h-[700px]">
        {/* Interactive Map Visual */}
        <div className="lg:col-span-5 bg-white rounded-[56px] border border-gray-100 p-12 shadow-sm flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="absolute top-8 left-8">
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-widest text-xs">UK Portfolio Map</h3>
            <p className="text-[10px] text-gray-400 font-black uppercase mt-1">Select region for risk audit</p>
          </div>
          
          <div className="w-full h-full max-h-[500px]">
             <UKMap 
               selectedRegion={selectedRegion} 
               onRegionSelect={setSelectedRegion} 
               regionWeights={clientDistribution}
             />
          </div>

          <div className="absolute bottom-8 right-8 flex flex-col gap-2">
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#991b1b] rounded-full" /><span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">High Risk / Density</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#1e3a8a] rounded-full" /><span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Standard / Medium</span></div>
          </div>
        </div>

        {/* Regional Intelligence Panel */}
        <div className="lg:col-span-7 space-y-8 flex flex-col">
          <div className="bg-gray-900 rounded-[56px] p-12 text-white flex-1 flex flex-col shadow-2xl relative overflow-hidden">
             <MapIcon size={200} className="absolute -bottom-20 -right-20 opacity-5" />
             
             {isLoading ? (
               <div className="flex-1 flex flex-col items-center justify-center space-y-6">
                 <Loader2 className="animate-spin text-blue-400" size={48} />
                 <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">Querying Legislative Archives...</p>
               </div>
             ) : analysis ? (
               <div className="relative z-10 flex-1 flex flex-col space-y-10 animate-in slide-in-from-right-8 duration-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-3xl font-black tracking-tighter uppercase tracking-widest">{analysis.regionName}</h4>
                      <p className="text-blue-400 font-black text-[10px] uppercase tracking-widest mt-1">Regional Audit Report</p>
                    </div>
                    <div className="text-right">
                       <div className="text-4xl font-black text-white">{analysis.riskScore}%</div>
                       <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Legislative Stress</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                     <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 space-y-4">
                        <div className="flex items-center gap-3 text-amber-400">
                          <AlertTriangle size={20} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Key Tax Variations</span>
                        </div>
                        <p className="text-sm font-medium text-gray-300 leading-relaxed">{analysis.taxVariations}</p>
                     </div>
                     <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 space-y-4">
                        <div className="flex items-center gap-3 text-blue-400">
                          <TrendingUp size={20} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Portfolio Exposure</span>
                        </div>
                        <div className="flex items-end gap-3">
                           <p className="text-4xl font-black">{clientDistribution[analysis.regionName] || 0}</p>
                           <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Active Engagements</p>
                        </div>
                     </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-500">Critical Updates</h5>
                    <div className="space-y-2">
                       {analysis.legislativeUpdates.map((update, i) => (
                         <div key={i} className="flex items-start gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-blue-400/30 transition-all group">
                            <ChevronRight size={16} className="text-blue-400 mt-0.5 group-hover:translate-x-1 transition-transform" />
                            <p className="text-xs font-bold text-gray-200">{update}</p>
                         </div>
                       ))}
                    </div>
                  </div>

                  <div className="mt-auto p-8 bg-blue-600 rounded-[32px] shadow-2xl flex items-center justify-between group cursor-pointer hover:bg-blue-500 transition-colors">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center"><Zap size={24}/></div>
                        <div>
                           <p className="text-[10px] font-black uppercase tracking-widest opacity-60">AI Strategy Insight</p>
                           <p className="text-sm font-black text-white">{analysis.recommendation}</p>
                        </div>
                     </div>
                     <ArrowRight className="group-hover:translate-x-2 transition-transform" size={24} />
                  </div>
               </div>
             ) : (
               <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                  <MapIcon size={64} />
                  <p className="text-xs font-black uppercase tracking-widest">Select a Region to Begin Deep Audit</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};
