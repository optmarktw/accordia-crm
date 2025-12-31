
import React, { useState } from 'react';
import { 
  FileText, Search, Plus, Filter, Download, 
  ExternalLink, Clock, ShieldCheck, Star,
  Copy, Eye, CheckCircle2, ChevronRight
} from 'lucide-react';

export const Templates: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Onboarding', 'HMRC Compliance', 'Internal', 'Letters'];

  const templates = [
    { name: 'Engagement Letter (Ltd)', category: 'Onboarding', status: 'HMRC-Ready', lastUpdated: '2 days ago', uses: 124 },
    { name: '64-8 Agent Authorisation', category: 'HMRC Compliance', status: 'Mandatory', lastUpdated: '1 month ago', uses: 890 },
    { name: 'VAT Change Notification', category: 'Letters', status: 'Standard', lastUpdated: '1 week ago', uses: 45 },
    { name: 'Self-Assessment Checklist', category: 'Onboarding', status: 'Recommended', lastUpdated: '3 days ago', uses: 212 },
    { name: 'Director Loan Statement', category: 'Internal', status: 'Internal', lastUpdated: '2 months ago', uses: 12 },
    { name: 'Anti-Money Laundering Risk', category: 'Onboarding', status: 'Statutory', lastUpdated: 'Yesterday', uses: 56 },
  ];

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Document Factory</h2>
          <p className="text-gray-500 font-medium mt-1">HMRC-compliant statutory templates and engagement tools.</p>
        </div>
        <button className="bg-blue-900 text-white px-8 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-2xl hover:scale-105 transition-all">
          <Plus size={18} /> New Template
        </button>
      </div>

      <div className="flex bg-gray-100/50 p-2 rounded-[32px] w-fit overflow-x-auto max-w-full">
        {categories.map((cat) => (
          <button 
            key={cat} 
            onClick={() => setActiveCategory(cat)}
            className={`px-10 py-4 rounded-[24px] text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeCategory === cat ? 'bg-white text-blue-900 shadow-xl' : 'text-gray-400 hover:text-gray-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {templates.filter(t => activeCategory === 'All' || t.category === activeCategory).map((t, i) => (
          <div key={i} className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm hover:shadow-2xl transition-all group flex flex-col justify-between min-h-[320px]">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-16 h-16 bg-gray-50 rounded-[24px] flex items-center justify-center text-blue-900 group-hover:scale-110 transition-transform duration-500">
                  <FileText size={28} />
                </div>
                <div className="flex gap-2">
                  <button className="p-3 bg-gray-50 text-gray-400 hover:text-blue-900 rounded-xl transition-all"><Star size={18}/></button>
                  <button className="p-3 bg-gray-50 text-gray-400 hover:text-blue-900 rounded-xl transition-all"><Copy size={18}/></button>
                </div>
              </div>
              <div>
                <span className="px-3 py-1 bg-blue-50 text-blue-900 text-[9px] font-black uppercase tracking-widest rounded-full">{t.category}</span>
                <h4 className="text-xl font-black text-gray-900 mt-3 leading-tight tracking-tight">{t.name}</h4>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase">
                    <Clock size={14}/> {t.lastUpdated}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-black uppercase tracking-widest">
                    <ShieldCheck size={14}/> {t.status}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="pt-8 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[9px] font-black text-gray-300 uppercase tracking-widest">
                <CheckCircle2 size={12}/> {t.uses} Generations
              </div>
              <button className="flex items-center gap-2 text-xs font-black text-blue-900 uppercase tracking-widest group-hover:translate-x-1 transition-all">
                Preview Template <ChevronRight size={16}/>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};