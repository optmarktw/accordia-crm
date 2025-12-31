
import React, { useState } from 'react';
import { 
  Folder, File, Search, Upload, Filter, MoreVertical, 
  ShieldCheck, Clock, Download, Plus, ChevronRight,
  HardDrive, FileText, Lock
} from 'lucide-react';

export const Documents: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const folders = [
    { name: 'Corporate Tax Returns', count: 124, icon: <FileText className="text-blue-600" /> },
    { name: 'KYC & Identity', count: 45, icon: <ShieldCheck className="text-emerald-600" /> },
    { name: 'Payroll Archives', count: 89, icon: <Lock className="text-purple-600" /> },
    { name: 'HMRC Correspondence', count: 12, icon: <Clock className="text-amber-600" /> },
  ];

  const recentFiles = [
    { name: 'CT600_Finsdev_2023.pdf', client: 'FINSDEV LIMITED', size: '1.2 MB', date: '2 hours ago', status: 'Verified' },
    { name: 'Passport_Copy_Dimitri.jpg', client: 'Individual: Dimitri Koh', size: '2.4 MB', date: '5 hours ago', status: 'In Review' },
    { name: 'VAT_Return_Q3.xlsx', client: 'TEN LTD', size: '450 KB', date: 'Yesterday', status: 'Verified' },
  ];

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Document Vault</h2>
          <p className="text-gray-500 font-medium mt-1">Encrypted statutory storage and client document exchange.</p>
        </div>
        <button className="bg-blue-900 text-white px-8 py-4 rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-2xl hover:scale-105 transition-all">
          <Upload size={18} /> Secure Upload
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {folders.map((f, i) => (
          <div key={i} className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group">
            <div className="w-16 h-16 bg-gray-50 rounded-[24px] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              {f.icon}
            </div>
            <h4 className="font-black text-gray-900 text-lg leading-tight mb-1">{f.name}</h4>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{f.count} Objects stored</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[48px] border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-10 border-b border-gray-100 flex items-center justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Query documents by client or file name..." 
              className="w-full pl-12 pr-6 py-4 bg-gray-50 border-none rounded-[20px] font-bold outline-none focus:ring-4 focus:ring-blue-50 transition-all"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="p-4 text-gray-400 hover:text-blue-900 transition-colors"><Filter size={24}/></button>
          </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-10 py-6">Filename</th>
              <th className="px-10 py-6">Client Entity</th>
              <th className="px-10 py-6">Date Added</th>
              <th className="px-10 py-6">Status</th>
              <th className="px-10 py-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {recentFiles.map((file, i) => (
              <tr key={i} className="hover:bg-gray-50/30 transition-colors group">
                <td className="px-10 py-8">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-900 rounded-xl"><File size={20}/></div>
                    <div>
                      <p className="font-black text-gray-900">{file.name}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{file.size}</p>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-8 font-bold text-sm text-gray-600 uppercase tracking-tight">{file.client}</td>
                <td className="px-10 py-8 text-xs font-bold text-gray-400">{file.date}</td>
                <td className="px-10 py-8">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    file.status === 'Verified' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {file.status}
                  </span>
                </td>
                <td className="px-10 py-8 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-3 text-gray-400 hover:text-blue-900 rounded-xl transition-all"><Download size={20}/></button>
                    <button className="p-3 text-gray-400 hover:text-blue-900 rounded-xl transition-all"><MoreVertical size={20}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};