
import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, Fingerprint, Key, AlertCircle } from 'lucide-react';

export const SecurityGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLocked, setIsLocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  // Simulation of session timeout
  useEffect(() => {
    let timeout: any;
    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        // Auto lock after 10 mins of inactivity (simulated as 30 mins in real world)
        // For demo purposes, we don't auto-lock immediately
      }, 600000);
    };

    window.addEventListener('mousemove', resetTimer);
    return () => window.removeEventListener('mousemove', resetTimer);
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1234') { // Default demo PIN
      setIsLocked(false);
      setPin('');
      setError(false);
    } else {
      setError(true);
      setTimeout(() => setError(false), 1000);
    }
  };

  if (isLocked) {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#020617] flex items-center justify-center p-6 overflow-hidden">
        {/* Abstract Security Background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-md w-full bg-white/5 backdrop-blur-3xl border border-white/10 p-12 rounded-[56px] shadow-2xl space-y-12 animate-in zoom-in-95 duration-500 text-center">
          <div className="space-y-4">
            <div className="w-24 h-24 bg-blue-900 rounded-[32px] flex items-center justify-center mx-auto shadow-2xl shadow-blue-900/40 border border-blue-800">
              <Lock className="text-white" size={40} />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight uppercase">Vault Locked</h1>
            <p className="text-blue-200/60 font-bold uppercase tracking-widest text-[10px]">Secure Practice Environment • Accordia CRM</p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-8">
            <div className="flex justify-center gap-4">
              {[1, 2, 3, 4].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                    pin.length > i ? 'bg-blue-500 border-blue-500 scale-125' : 'border-white/20'
                  }`}
                />
              ))}
            </div>

            <div className="relative group">
              <Key className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-blue-400 transition-colors" size={20} />
              <input 
                autoFocus
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="ENTER PIN"
                className={`w-full bg-white/5 border-2 rounded-[24px] py-6 pl-16 pr-6 text-white font-black tracking-[1em] text-center outline-none transition-all ${
                  error ? 'border-red-500 animate-shake' : 'border-white/10 focus:border-blue-500/50 focus:bg-white/10'
                }`}
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 text-white py-6 rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-blue-500 transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3"
            >
              <Fingerprint size={20} /> Access Practice Vault
            </button>
          </form>

          {error && (
            <div className="flex items-center justify-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest animate-in fade-in">
              <AlertCircle size={14} /> Invalid Access Credentials
            </div>
          )}

          <div className="pt-4 border-t border-white/5 flex items-center justify-center gap-4">
            <ShieldCheck className="text-emerald-500" size={16} />
            <span className="text-[9px] text-white/40 font-black uppercase tracking-widest">End-to-End Encrypted Session</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <button 
        onClick={() => setIsLocked(true)}
        className="fixed bottom-8 right-8 z-[100] bg-gray-900 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all flex items-center justify-center group"
        title="Lock Vault"
      >
        <Lock size={20} className="group-hover:text-blue-400" />
      </button>
      {children}
    </>
  );
};