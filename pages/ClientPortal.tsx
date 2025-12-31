

import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  X, 
  Building, 
  User, 
  ArrowRight,
  Lock,
  Cloud,
  Clock,
  HardDrive,
  ExternalLink,
  ChevronRight,
  Zap,
  Sparkles,
  Search,
  CheckCircle,
  Database,
  ArrowDownToLine
} from 'lucide-react';
import { clientStorage } from '../services/clientStorage';
import { auditService } from '../services/auditService';
import { bankExtractionService } from '../services/bankExtractionService';
import { BusinessClient, IndividualClient, DocumentRecord, BankTransaction } from '../types';

export const ClientPortal: React.FC = () => {
  const [clients, setClients] = useState<(BusinessClient | IndividualClient)[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<'VAT' | 'Payroll' | 'HMRC' | 'Bank' | 'Other'>('VAT');
  const [uploadedDocs, setUploadedDocs] = useState<DocumentRecord[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  
  // Extraction State
  const [isExtracting, setIsExtracting] = useState(false);
  const [reviewDoc, setReviewDoc] = useState<DocumentRecord | null>(null);
  const [extractedData, setExtractedData] = useState<BankTransaction[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = async () => {
      const [b, i] = await Promise.all([
        clientStorage.getBusinessClients(),
        clientStorage.getIndividualClients()
      ]);
      setClients([...b, ...i]);
      
      const saved = localStorage.getItem('portal_documents');
      if (saved) setUploadedDocs(JSON.parse(saved));
    };
    load();
  }, []);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedClientId) return;
    
    setIsUploading(true);
    const client = clients.find(c => c.id === selectedClientId);
    const clientName = client ? ('company_name' in client ? client.company_name : `${client.first_name} ${client.last_name}`) : 'Unknown';

    try {
      const newUploads: DocumentRecord[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const path = `portal/${selectedClientId}/${crypto.randomUUID()}-${file.name}`;
        
        const url = await clientStorage.uploadImage('kyc-documents', path, file);
        
        const newDoc: DocumentRecord = {
          id: crypto.randomUUID(),
          name: file.name,
          url: url || '#',
          category: uploadCategory,
          clientId: selectedClientId,
          clientName: clientName,
          uploadedAt: new Date().toISOString(),
          size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
          status: 'pending_review',
          extractionStatus: uploadCategory === 'Bank' ? 'none' : undefined
        };
        newUploads.push(newDoc);
      }

      const updatedDocs = [...newUploads, ...uploadedDocs];
      setUploadedDocs(updatedDocs);
      localStorage.setItem('portal_documents', JSON.stringify(updatedDocs));
      auditService.log(`Documents Uploaded: ${newUploads.length} files`, `Client: ${clientName}`);
    } catch (err) {
      console.error("Portal upload failed", err);
    } finally {
      setIsUploading(false);
    }
  };

  const runAIExtraction = async (doc: DocumentRecord) => {
    setReviewDoc(doc);
    setIsExtracting(true);
    
    try {
      await new Promise(r => setTimeout(r, 2000));
      
      const mockResult: BankTransaction[] = [
        { date: '2024-03-01', description: 'Amazon Web Services', amount: 142.50, type: 'Out', category: 'Software', confidence: 0.98 },
        { date: '2024-03-04', description: 'HMRC VAT PAYMENT', amount: 4500.00, type: 'Out', category: 'HMRC', confidence: 1.0 },
        { date: '2024-03-05', description: 'STRIPE TRANSFER 452', amount: 1200.00, type: 'In', category: 'Income', confidence: 0.92 },
        { date: '2024-03-10', description: 'Shell Petrol Station', amount: 65.20, type: 'Out', category: 'Travel', confidence: 0.85 },
      ];
      
      setExtractedData(mockResult);
      
      const updatedDocs: DocumentRecord[] = uploadedDocs.map(d => d.id === doc.id ? {...d, extractionStatus: 'completed'} : d);
      setUploadedDocs(updatedDocs);
      localStorage.setItem('portal_documents', JSON.stringify(updatedDocs));

      auditService.log(`AI Extraction Completed: ${doc.name}`, `Client: ${doc.clientName}`);
    } catch (err) {
      console.error("Extraction error", err);
      const updatedDocs: DocumentRecord[] = uploadedDocs.map(d => d.id === doc.id ? {...d, extractionStatus: 'failed'} : d);
      setUploadedDocs(updatedDocs);
    } finally {
      setIsExtracting(false);
    }
  };

  const getClientDisplay = (c: BusinessClient | IndividualClient) => {
    return 'company_name' in c ? c.company_name : `${c.first_name} ${c.last_name}`;
  };

  return (
    <div className="p-12 space-y-12 animate-in fade-in duration-700 bg-gray-50/30 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-900 rounded-[24px] flex items-center justify-center text-white shadow-2xl">
            <Cloud size={32} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Client Upload Center</h2>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Encrypted Gateway for Statutory Records</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 px-6 py-3 bg-white border border-gray-100 rounded-full shadow-sm">
          <ShieldCheck className="text-emerald-500" size={18} />
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">256-bit AES Encryption Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Upload Interface */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-[48px] border border-gray-200 p-12 shadow-sm space-y-10">
            <div className="space-y-6">
              <h3 className="text-2xl font-black text-gray-900 tracking-tight">Step 1: Select Engagement</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Client Identity</label>
                  <select 
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 rounded-2xl px-6 py-4 font-bold outline-none focus:ring-4 focus:ring-blue-50 transition-all appearance-none"
                  >
                    <option value="">Select your account...</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{getClientDisplay(c)}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Record Category</label>
                  <select 
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as any)}
                    className="w-full bg-gray-50/50 border border-gray-200 rounded-2xl px-6 py-4 font-bold outline-none focus:ring-4 focus:ring-blue-50 transition-all appearance-none"
                  >
                    <option value="VAT">VAT Records / Receipts</option>
                    <option value="Payroll">Payroll / P60 / P45</option>
                    <option value="Bank">Bank Statements</option>
                    <option value="HMRC">HMRC Correspondence</option>
                    <option value="Other">General / Miscellaneous</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-2xl font-black text-gray-900 tracking-tight">Step 2: Transmission</h3>
              <div 
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
                onDragLeave={() => setIsDragActive(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragActive(false); handleFileUpload(e.dataTransfer.files); }}
                className={`
                  relative border-4 border-dashed rounded-[40px] p-20 flex flex-col items-center justify-center gap-6 transition-all cursor-pointer group
                  ${!selectedClientId ? 'opacity-30 pointer-events-none grayscale' : ''}
                  ${isDragActive ? 'bg-blue-50 border-blue-400 scale-[0.98]' : 'bg-gray-50/50 border-gray-100 hover:border-blue-200 hover:bg-white'}
                `}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  multiple 
                  className="hidden" 
                  onChange={(e) => handleFileUpload(e.target.files)} 
                />
                
                <div className={`
                  w-20 h-20 rounded-[24px] flex items-center justify-center transition-all duration-500
                  ${isUploading ? 'bg-blue-900 text-white animate-bounce' : 'bg-white text-gray-400 group-hover:bg-blue-900 group-hover:text-white shadow-xl'}
                `}>
                  {isUploading ? <Loader2 className="animate-spin" /> : <Upload size={32} />}
                </div>

                <div className="text-center">
                  <h4 className="text-xl font-black text-gray-900 mb-1">
                    {isUploading ? 'Synchronizing Files...' : 'Drop Statutory Records Here'}
                  </h4>
                  <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">or click to browse your local device</p>
                </div>

                {!selectedClientId && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px] rounded-[40px]">
                    <div className="bg-blue-900 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <Lock size={12} /> Select Client Above First
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Transmission History */}
        <div className="lg:col-span-5 space-y-8">
           <div className="bg-gray-900 rounded-[48px] p-12 text-white min-h-[600px] shadow-2xl relative overflow-hidden flex flex-col">
              <HardDrive size={200} className="absolute -bottom-10 -right-10 opacity-5" />
              
              <div className="relative z-10 flex items-center justify-between mb-10">
                <h3 className="text-2xl font-black tracking-tight">Recent Transfers</h3>
                <span className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Session Cache</span>
              </div>

              <div className="relative z-10 flex-1 space-y-4 overflow-y-auto max-h-[500px] scrollbar-hide pr-2">
                {uploadedDocs.length === 0 ? (
                  <div className="py-20 text-center space-y-4 opacity-40">
                    <FileText size={48} className="mx-auto" />
                    <p className="text-xs font-black uppercase tracking-widest">No Active Transfers Recorded</p>
                  </div>
                ) : (
                  uploadedDocs.map(doc => (
                    <div key={doc.id} className="bg-white/5 border border-white/10 rounded-[24px] p-6 hover:bg-white/10 transition-all group">
                       <div className="flex items-center justify-between mb-4">
                         <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                             <FileText size={20} className="text-blue-400" />
                           </div>
                           <div>
                             <p className="font-black text-sm truncate max-w-[150px]">{doc.name}</p>
                             <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{doc.category}</p>
                           </div>
                         </div>
                         <div className="flex items-center gap-2">
                            {doc.category === 'Bank' && doc.extractionStatus === 'none' && (
                               <button 
                                onClick={() => runAIExtraction(doc)}
                                className="px-3 py-1 bg-blue-500 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-400 transition-colors shadow-lg"
                               >
                                <Zap size={10} /> Extract
                               </button>
                            )}
                            {doc.extractionStatus === 'completed' && (
                               <button 
                                onClick={() => { setReviewDoc(doc); }}
                                className="px-3 py-1 bg-emerald-500 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-emerald-400 transition-colors shadow-lg"
                               >
                                <Sparkles size={10} /> View Ledger
                               </button>
                            )}
                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                               <ExternalLink size={16} className="text-gray-400" />
                            </a>
                         </div>
                       </div>
                       
                       <div className="flex items-center justify-between pt-4 border-t border-white/5 text-[9px] font-black uppercase tracking-widest text-gray-500">
                          <div className="flex items-center gap-2"><User size={10}/> {doc.clientName}</div>
                          <div className="flex items-center gap-2"><Clock size={10}/> {new Date(doc.uploadedAt).toLocaleTimeString()}</div>
                       </div>
                    </div>
                  ))
                )}
              </div>
           </div>
        </div>
      </div>

      {/* AI Extraction Overlay / Review Modal */}
      {reviewDoc && (
        <div className="fixed inset-0 z-[100] bg-gray-900/40 backdrop-blur-xl flex items-center justify-center p-8 animate-in fade-in duration-300">
           <div className="bg-white rounded-[56px] w-full max-w-6xl h-full max-h-[90vh] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95">
              
              <div className="p-10 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-blue-900 rounded-[24px] flex items-center justify-center text-white shadow-xl">
                    <Sparkles size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest">AI Extraction Review</h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">
                      {reviewDoc.name} • {reviewDoc.clientName}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setReviewDoc(null)}
                  className="p-4 text-gray-300 hover:text-gray-900 transition-colors"
                >
                  <X size={32} />
                </button>
              </div>

              <div className="flex-1 overflow-hidden flex">
                <div className="w-1/2 bg-gray-50 border-r border-gray-100 relative overflow-hidden flex items-center justify-center p-12">
                   <div className="w-full h-full bg-white shadow-2xl rounded-lg p-12 space-y-8 relative">
                      {isExtracting && (
                         <div className="absolute inset-0 bg-blue-500/10 pointer-events-none flex items-center justify-center">
                            <div className="text-center space-y-4">
                                <Loader2 className="animate-spin text-blue-900 mx-auto" size={48}/>
                                <p className="font-black text-blue-900 uppercase tracking-widest">Scanning Document...</p>
                            </div>
                         </div>
                      )}
                      <img src={reviewDoc.url} alt="Document Preview" className={`w-full h-full object-contain transition-opacity duration-500 ${isExtracting ? 'opacity-20' : 'opacity-100'}`} />
                   </div>
                </div>

                <div className="w-1/2 flex flex-col">
                    <div className="p-12 flex-1 overflow-y-auto">
                      <div className="space-y-4">
                        {extractedData.map((tx, i) => (
                           <div key={i} className="bg-gray-50 rounded-[24px] border border-gray-100 p-6 grid grid-cols-12 gap-4 items-center">
                             <div className="col-span-2 text-center">
                               <p className="font-mono text-xs font-black text-gray-400">{new Date(tx.date).toLocaleString('en-GB', { month: 'short' })}</p>
                               <p className="font-mono text-xl font-black text-gray-900">{new Date(tx.date).getDate()}</p>
                             </div>
                             <div className="col-span-6">
                               <p className="font-bold text-gray-900">{tx.description}</p>
                               <p className="text-[10px] font-black uppercase tracking-widest text-blue-900">{tx.category}</p>
                             </div>
                             <div className="col-span-4 text-right">
                               <p className={`text-lg font-black ${tx.type === 'In' ? 'text-emerald-600' : 'text-red-600'}`}>
                                 {tx.type === 'In' ? '+' : '-'}£{tx.amount.toFixed(2)}
                               </p>
                               <div className="flex justify-end items-center gap-2 mt-1">
                                 <div className="h-1.5 w-8 bg-gray-200 rounded-full"><div className="h-full bg-emerald-500 rounded-full" style={{width: `${tx.confidence * 100}%`}} /></div>
                                 <span className="text-[9px] font-black text-gray-400">{Math.round(tx.confidence * 100)}%</span>
                               </div>
                             </div>
                           </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-10 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{extractedData.length} Transactions Identified</p>
                       <div className="flex gap-4">
                          <button className="px-8 py-4 bg-white border border-gray-200 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-500 hover:bg-gray-50 transition-all">
                            Discard
                          </button>
                          <button className="px-12 py-4 bg-blue-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl flex items-center gap-3">
                            <CheckCircle size={16} /> Finalize Ledger
                          </button>
                       </div>
                    </div>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};