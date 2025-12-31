
import React, { useState, useRef, useEffect } from 'react';
import { 
  Brain, 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Lightbulb, 
  ShieldCheck,
  Zap,
  ChevronRight,
  Copy,
  RefreshCw,
  Check
} from 'lucide-react';
import { aiService } from '../services/aiService';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isThinking?: boolean;
}

export const PracticeIntelligence: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: "Welcome to Accordia Deep Intelligence. I'm connected to the Gemini 3 Pro engine with live UK statutory awareness. How can I help optimize your practice today?" 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleCopy = (content: string, id: number) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userQuery = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setIsLoading(true);

    // Initial assistant message for streaming
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    try {
      const stream = aiService.streamPracticeIntelligence(userQuery);
      let fullContent = "";
      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1].content = fullContent;
          return newMsgs;
        });
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Error: Unable to reach deep reasoning engine. Please ensure your environment is correctly configured." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-gray-50/30">
      {/* Header Info */}
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
            <Brain size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Practice Intelligence</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Live Streaming • Deep Reasoning</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-2">
            <Zap size={16} className="text-blue-900" />
            <span className="text-xs font-bold text-blue-900">32k Thinking Budget</span>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
      >
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex gap-4 max-w-4xl w-full ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                msg.role === 'user' ? 'bg-blue-900 text-white' : 'bg-white border border-gray-200 text-blue-900'
              }`}>
                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className={`relative p-6 rounded-3xl shadow-sm group w-fit ${
                msg.role === 'user' 
                  ? 'bg-blue-900 text-white rounded-tr-none' 
                  : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
              }`}>
                <div className="prose prose-sm max-w-none prose-slate">
                  {msg.content === '' && msg.role === 'assistant' ? (
                    <div className="flex gap-1 py-2">
                       <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" />
                       <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                       <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  ) : (
                    msg.content.split('\n').map((line, j) => (
                      <p key={j} className="mb-2 last:mb-0 leading-relaxed">{line}</p>
                    ))
                  )}
                </div>
                {msg.content !== '' && (
                  <div className={`absolute top-2 ${msg.role === 'user' ? 'right-full mr-2' : 'left-full ml-2'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                    <button 
                      onClick={() => handleCopy(msg.content, i)}
                      className="p-2 bg-white border border-gray-100 rounded-lg shadow-sm text-gray-400 hover:text-blue-900 transition-all"
                    >
                      {copiedId === i ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-8 bg-white border-t border-gray-200">
        <form onSubmit={handleSubmit} className="max-w-5xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Describe a complex tax scenario or request practice growth strategies..."
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 pr-32 outline-none focus:ring-4 focus:ring-blue-50 focus:bg-white transition-all text-sm min-h-[60px] max-h-[200px] resize-none font-bold"
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            <button 
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-blue-900 text-white px-5 py-2 rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 shadow-xl hover:bg-blue-800 disabled:opacity-50 transition-all"
            >
              {isLoading ? 'Processing' : 'Analyze'}
              {isLoading ? <Loader2 className="animate-spin" size={14} /> : <Send size={14} />}
            </button>
          </div>
        </form>
        <div className="max-w-5xl mx-auto mt-4 flex items-center justify-center gap-8">
          <div className="flex items-center gap-2 text-gray-300">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">HMRC Policy Integrated</span>
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <Lightbulb size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Strategic Reasoning</span>
          </div>
        </div>
      </div>
    </div>
  );
};