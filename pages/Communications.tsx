
import React, { useState } from 'react';
import { 
  Mail, Send, Sparkles, User, Search, Filter, 
  Inbox, Archive, Clock, Star, Paperclip, 
  Loader2, Brain, Bot, ChevronRight
} from 'lucide-react';
import { aiService } from '../services/aiService';

export const Communications: React.FC = () => {
  const [selectedThread, setSelectedThread] = useState<number | null>(0);
  const [isDrafting, setIsDrafting] = useState(false);
  const [aiContext, setAiContext] = useState('');
  const [draftContent, setDraftContent] = useState('');

  const threads = [
    { id: 1, sender: 'Dimitri Koh', subject: 'Self Assessment Query 2024', preview: 'Hi Abubakar, regarding the recent tax code change...', time: '10:24 AM', unread: true },
    { id: 2, sender: 'TEN LTD', subject: 'VAT Return Submission', preview: 'The figures for Q3 are attached. Please review...', time: 'Yesterday', unread: false },
    { id: 3, sender: 'HMRC (System)', subject: 'Submission Receipt: FINSDEV', preview: 'Your corporation tax submission has been received...', time: '2 days ago', unread: false },
  ];

  const handleAiDraft = async () => {
    if (!aiContext) return;
    setIsDrafting(true);
    const draft = await aiService.draftProfessionalEmail(aiContext, threads[selectedThread || 0].sender);
    setDraftContent(draft || '');
    setIsDrafting(false);
  };

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white animate-in fade-in duration-700">
      {/* Thread List */}
      <div className="w-[400px] border-r border-gray-100 flex flex-col">
        <div className="p-8 border-b border-gray-100">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-6">Correspondence</h2>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Search messages..." className="w-full pl-12 pr-6 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold outline-none" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {threads.map((t, i) => (
            <div 
              key={t.id} 
              onClick={() => setSelectedThread(i)}
              className={`p-8 cursor-pointer transition-all border-b border-gray-50 hover:bg-gray-50 ${selectedThread === i ? 'bg-blue-50/50 border-r-4 border-r-blue-900' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-black text-gray-900">{t.sender}</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase">{t.time}</span>
              </div>
              <p className={`text-sm mb-2 ${t.unread ? 'font-black text-blue-900' : 'font-bold text-gray-600'}`}>{t.subject}</p>
              <p className="text-xs text-gray-400 line-clamp-1 font-medium">{t.preview}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Thread Content */}
      <div className="flex-1 flex flex-col bg-gray-50/30">
        {selectedThread !== null ? (
          <>
            <div className="p-10 bg-white border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-blue-900 rounded-[24px] flex items-center justify-center text-white font-black text-xl shadow-xl shadow-blue-100">
                  {threads[selectedThread].sender.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900">{threads[selectedThread].sender}</h3>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Status: Registered Client</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="p-4 text-gray-400 hover:text-blue-900 transition-colors"><Archive size={20}/></button>
                <button className="p-4 text-gray-400 hover:text-blue-900 transition-colors"><Star size={20}/></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-12 space-y-12">
               <div className="flex justify-start">
                  <div className="max-w-3xl bg-white border border-gray-100 p-10 rounded-[40px] rounded-tl-none shadow-sm space-y-4">
                    <p className="font-bold text-gray-700 leading-relaxed">
                      Hi Abubakar,<br/><br/>
                      I've received a notice from HMRC regarding my tax code for the 2024/25 year. It looks different than expected. Could you take a look and advise if I need to take any action?<br/><br/>
                      Best regards,<br/>
                      {threads[selectedThread].sender}
                    </p>
                  </div>
               </div>

               {draftContent && (
                 <div className="flex justify-end animate-in slide-in-from-right-8 duration-500">
                    <div className="max-w-3xl bg-blue-900 text-white p-10 rounded-[40px] rounded-tr-none shadow-2xl space-y-6">
                      <div className="flex items-center gap-2 text-blue-300 mb-4">
                        <Sparkles size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">AI Generated Draft</span>
                      </div>
                      <textarea 
                        className="w-full bg-transparent border-none text-blue-50 font-bold leading-relaxed resize-none outline-none focus:ring-0" 
                        rows={8}
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                      />
                    </div>
                 </div>
               )}
            </div>

            {/* AI Drafting Tray */}
            <div className="p-10 bg-white border-t border-gray-100">
              <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-gray-50 rounded-[32px] p-8 border border-gray-100">
                  <div className="flex items-center gap-3 text-blue-900 mb-4">
                    <Bot size={24}/>
                    <h4 className="font-black text-gray-900 uppercase tracking-widest text-sm">Professional Draft Engine</h4>
                  </div>
                  <div className="flex gap-4">
                    <input 
                      value={aiContext}
                      onChange={(e) => setAiContext(e.target.value)}
                      placeholder="e.g. Explain that the code change is due to the new benefit-in-kind rules..."
                      className="flex-1 bg-white border border-gray-200 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:ring-4 focus:ring-blue-50 transition-all"
                    />
                    <button 
                      onClick={handleAiDraft}
                      disabled={isDrafting || !aiContext}
                      className="bg-blue-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-xl hover:scale-105 disabled:opacity-50 transition-all"
                    >
                      {isDrafting ? <Loader2 className="animate-spin" size={18}/> : <Sparkles size={18}/>}
                      Compose Draft
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex gap-4">
                    <button className="p-4 text-gray-400 hover:text-blue-900 transition-colors"><Paperclip size={24}/></button>
                  </div>
                  <button className="bg-blue-900 text-white px-12 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs shadow-2xl flex items-center gap-2">
                    Send Message <Send size={16}/>
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40">
            <Mail size={120} className="text-gray-300" />
            <p className="font-black text-gray-400 uppercase tracking-widest">Select a thread to engage</p>
          </div>
        )}
      </div>
    </div>
  );
};