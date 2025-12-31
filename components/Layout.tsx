
import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, Users, CheckSquare, TrendingUp, Mail, Folder, Clock, 
  BarChart, FileText, Settings, ChevronDown, Bell, Search, User,
  Plus, Menu, X, Brain, ShieldCheck, Cloud, CloudOff, Activity,
  RefreshCcw, CheckCircle2, Zap, Gavel, Globe, LogOut, HelpCircle, LifeBuoy
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clientStorage } from '../services/clientStorage';

const navigation = [
  { label: 'Dashboard', path: '/' },
  { label: 'Intelligence', path: '/intelligence' },
  { 
    label: 'Clients', 
    path: '/clients',
    children: [
      { label: 'Business Clients', path: '/clients/business' },
      { label: 'Individual Clients', path: '/clients/individual' }
    ]
  },
  { label: 'Tasks', path: '/tasks' },
  { label: 'Compliance', path: '/compliance' },
  { label: 'Workload', path: '/workload' },
  { label: 'Documents', path: '/documents' },
  { label: 'Billing', path: '/billing' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="flex h-screen bg-gray-50/50">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col shadow-sm">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-900 rounded-xl flex items-center justify-center text-white shadow-lg">
            <ShieldCheck size={20}/>
          </div>
          <span className="text-xl font-black text-gray-900">Accordia</span>
        </div>
        <nav className="flex-1 px-6 space-y-2">
          {navigation.map(item => (
            !item.children ? (
              <Link 
                key={item.label} 
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                  location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
                    ? 'bg-blue-900 text-white shadow-lg shadow-blue-100' 
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <div key={item.label}>
                <span className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-bold ${
                  location.pathname.startsWith(item.path) ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {item.label}
                </span>
                <div className="pl-4 mt-1 space-y-1">
                  {item.children.map(child => (
                     <Link 
                      key={child.label} 
                      to={child.path}
                      className={`flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                        location.pathname === child.path
                          ? 'bg-blue-50 text-blue-900' 
                          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </div>
            )
          ))}
        </nav>
        <div className="p-6">
          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
             <div className="flex items-center gap-3">
                <LifeBuoy size={20} className="text-gray-400" />
                <div>
                   <h4 className="font-bold text-sm text-gray-900">Help & Support</h4>
                   <p className="text-xs text-gray-500 mt-0.5">Contact us for assistance</p>
                </div>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100">
          <div className="max-w-[95rem] mx-auto px-8">
            <div className="h-20 flex items-center justify-end">
              <div ref={profileRef} className="relative">
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600">AH</div>
                  <div>
                     <p className="text-sm font-bold text-gray-900">Abubakar Hussein</p>
                     <p className="text-xs text-gray-500">Global Admin</p>
                  </div>
                  <ChevronDown size={16} className={`text-gray-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>
                {isProfileOpen && (
                  <div className="absolute top-full right-0 mt-4 w-64 bg-white rounded-2xl border border-gray-100 shadow-2xl p-4 animate-in fade-in zoom-in-95">
                    <Link to="/settings" className="flex items-center gap-3 p-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50">
                      <Settings size={16}/> Practice Settings
                    </Link>
                    <a href="#" className="flex items-center gap-3 p-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50">
                      <HelpCircle size={16}/> Help Center
                    </a>
                    <div className="h-px bg-gray-100 my-2" />
                    <a href="#" className="flex items-center gap-3 p-3 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg">
                      <LogOut size={16}/> Log Out
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[95rem] mx-auto px-8 py-12">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
