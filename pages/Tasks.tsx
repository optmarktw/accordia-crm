
import React, { useState, useMemo } from 'react';
import { 
  Plus, Calendar, Trash2, Clock, AlertCircle, CheckCircle2, MoreVertical,
  X, Loader2, ChevronRight, Filter, ArrowRightCircle, ShieldCheck, Building,
  Tag, AlignLeft, Search, Check, ChevronDown, ListTodo, CircleDashed, FastForward,
  Link as LinkIcon, Users, Settings2, Bell, RefreshCw, Flame
} from 'lucide-react';
import { auditService } from '../services/auditService';
import { Task } from '../types';
import { usePractice } from '../contexts/PracticeContext';

type ColumnType = 'pending' | 'in_progress' | 'review' | 'completed';

export const Tasks: React.FC = () => {
  const { tasks, team, businessClients, individualClients, isLoading, upsertTask, deleteTask } = usePractice();
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'board' | 'list'>('board');
  const [filters, setFilters] = useState({ assigneeId: '', clientId: '', priority: '', status: '', dueDate: '' });
  const [sort, setSort] = useState({ key: 'createdAt', direction: 'desc' });
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());

  const clients = useMemo(() => [...businessClients, ...individualClients], [businessClients, individualClients]);

  const [newTask, setNewTask] = useState({
    title: '', description: '', priority: 'medium' as 'low' | 'medium' | 'high',
    assignedToId: '', dueDate: new Date().toISOString().split('T')[0],
    clientId: '', dependsOn: [] as string[], reminder: '1d' as Task['reminder']
  });

  const columns: { id: ColumnType; label: string; color: string }[] = [
    { id: 'pending', label: 'Backlog / New', color: 'bg-gray-400' },
    { id: 'in_progress', label: 'Active Processing', color: 'bg-blue-600' },
    { id: 'review', label: 'Statutory Review', color: 'bg-amber-500' },
    { id: 'completed', label: 'Filed & Closed', color: 'bg-emerald-600' }
  ];

  const processedTasks = useMemo(() => {
    let tasksToShow = tasks.filter(task => {
      if (filters.assigneeId && task.assignedToId !== filters.assigneeId) return false;
      if (filters.clientId && task.clientId !== filters.clientId) return false;
      if (filters.priority && task.priority !== filters.priority) return false;
      if (filters.status && task.status !== filters.status) return false;
      if (filters.dueDate && !task.dueDate.includes(filters.dueDate)) return false;
      return true;
    });

    tasksToShow.sort((a, b) => {
      if (sort.key === 'dueDate') {
        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        return sort.direction === 'asc' ? dateA - dateB : dateB - dateA;
      }
      if (sort.key === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return sort.direction === 'asc' 
          ? priorityOrder[a.priority] - priorityOrder[b.priority] 
          : priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sort.direction === 'asc' ? dateA - dateB : dateB - dateA;
    });
    
    return tasksToShow;
  }, [tasks, filters, sort]);
  
  const isTaskBlocked = (task: Task, allTasks: Task[]): boolean => {
    if (!task.dependsOn || task.dependsOn.length === 0) return false;
    return task.dependsOn.some(depId => {
      const prerequisite = allTasks.find(t => t.id === depId);
      return prerequisite && prerequisite.status !== 'completed';
    });
  };
  
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = async (e: React.DragEvent, newStatus: ColumnType) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const taskToMove = tasks.find(t => t.id === taskId);
    if (taskToMove && taskToMove.status !== newStatus) {
      await upsertTask({ ...taskToMove, status: newStatus });
      auditService.log(`Task "${taskToMove.title}" moved to ${newStatus}`, 'Workflow');
    }
  };


  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title || !newTask.assignedToId) return;
    const task: Task = { id: crypto.randomUUID(), title: newTask.title, description: newTask.description, status: 'pending', priority: newTask.priority, assignedToId: newTask.assignedToId, dueDate: newTask.dueDate, clientId: newTask.clientId, createdAt: new Date().toISOString(), dependsOn: newTask.dependsOn, reminder: newTask.reminder };
    await upsertTask(task);
    setIsAdding(false);
    setNewTask({ title: '', description: '', priority: 'medium', assignedToId: '', dueDate: new Date().toISOString().split('T')[0], clientId: '', dependsOn: [], reminder: '1d' });
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    await deleteTask(id);
  };
  
  const handleBatchDelete = async () => {
    if (!confirm(`Delete ${selectedTaskIds.size} tasks?`)) return;
    for (const id of selectedTaskIds) await deleteTask(id);
    setSelectedTaskIds(new Set());
  };

  const handleBatchUpdate = async (update: Partial<Task>) => {
    for (const id of selectedTaskIds) {
      const task = tasks.find(t => t.id === id);
      if(task) await upsertTask({ ...task, ...update });
    }
    setSelectedTaskIds(new Set());
  };

  const getMemberName = (id: string) => team.find(m => m.id === id)?.name || 'Unassigned';
  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    return client ? ('company_name' in client ? client.company_name : `${client.first_name} ${client.last_name}`) : 'Internal';
  };

  const priorityStyles = {
    high: { icon: Flame, text: 'text-red-600', bg: 'bg-red-50', border: 'border-red-500' },
    medium: { icon: ChevronRight, text: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-500' },
    low: { icon: ChevronDown, text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-500' }
  };
  
  const statusStyles: Record<ColumnType, string> = {
    pending: 'bg-gray-100 text-gray-500', review: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-blue-100 text-blue-700', completed: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <div className="p-12 space-y-8 animate-in fade-in duration-700 bg-gray-50/30 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter uppercase tracking-widest">Practice Workflows</h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Lifecycle management for statutory and advisory engagements.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white p-1 rounded-xl border border-gray-200 flex gap-1 shadow-sm">
             <button onClick={() => setActiveTab('board')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase ${activeTab === 'board' ? 'bg-blue-900 text-white' : 'text-gray-400'}`}>Kanban</button>
             <button onClick={() => setActiveTab('list')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase ${activeTab === 'list' ? 'bg-blue-900 text-white' : 'text-gray-400'}`}>List</button>
          </div>
          <button onClick={() => setIsAdding(true)} className="bg-blue-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase flex items-center gap-2"><Plus size={18} /> New Workflow</button>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg p-4 rounded-3xl border border-gray-200 flex items-center gap-4 shadow-sm text-xs font-bold text-gray-500">
        <select value={filters.assigneeId} onChange={e => setFilters(f => ({...f, assigneeId: e.target.value}))} className="bg-transparent px-3 py-1"><option value="">All Staff</option>{team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
        <select value={filters.clientId} onChange={e => setFilters(f => ({...f, clientId: e.target.value}))} className="bg-transparent px-3 py-1"><option value="">All Clients</option>{clients.map(c => <option key={c.id} value={c.id}>{getClientName(c.id)}</option>)}</select>
        <select value={filters.priority} onChange={e => setFilters(f => ({...f, priority: e.target.value}))} className="bg-transparent px-3 py-1"><option value="">All Priorities</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
        <select value={filters.status} onChange={e => setFilters(f => ({...f, status: e.target.value}))} className="bg-transparent px-3 py-1"><option value="">All Statuses</option>{columns.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <input type="text" value={filters.dueDate} onChange={e => setFilters(f => ({...f, dueDate: e.target.value}))} placeholder="Due Date (YYYY-MM)" className="bg-transparent px-3 py-1"/>
        <select onChange={e => setSort(JSON.parse(e.target.value))} className="ml-auto bg-transparent px-3 py-1"><option value={JSON.stringify({key: 'createdAt', direction: 'desc'})}>Sort By...</option><option value={JSON.stringify({key: 'dueDate', direction: 'asc'})}>Due Date (Oldest)</option><option value={JSON.stringify({key: 'dueDate', direction: 'desc'})}>Due Date (Newest)</option><option value={JSON.stringify({key: 'priority', direction: 'desc'})}>Priority (High-Low)</option></select>
      </div>

      {isLoading ? <Loader2 className="animate-spin" /> : activeTab === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {columns.map(col => (
                <div 
                    key={col.id} 
                    className="space-y-6"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, col.id)}
                >
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${col.color}`} />
                        <h3 className="text-sm font-black uppercase text-gray-500 tracking-widest">{col.label}</h3>
                    </div>
                    <div className="space-y-4 min-h-[200px]">
                        {processedTasks
                            .filter(t => t.status === col.id)
                            .map(task => {
                                const { icon: PrioIcon, text, border, bg } = priorityStyles[task.priority];
                                const isBlocked = isTaskBlocked(task, tasks);
                                const assignee = team.find(m => m.id === task.assignedToId);
                                const assigneeInitials = assignee ? assignee.name.split(' ').map(n=>n[0]).join('') : '?';
                                const clientName = task.clientId ? getClientName(task.clientId) : 'Internal Task';

                                return (
                                    <div 
                                        key={task.id}
                                        draggable={!isBlocked}
                                        onDragStart={(e) => handleDragStart(e, task.id)}
                                        className={`bg-white p-5 rounded-xl shadow-sm border-l-4 ${border} flex flex-col justify-between min-h-[140px] ${isBlocked ? 'opacity-60 cursor-not-allowed' : 'hover:shadow-lg transition-shadow cursor-grab active:cursor-grabbing'}`}
                                    >
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm leading-snug">{task.title}</p>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-1">{clientName}</p>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between">
                                            <span className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${bg} ${text}`}>
                                                <PrioIcon size={12} />
                                                {task.priority}
                                            </span>
                                            <div title={`Assigned to: ${assignee?.name || 'Unassigned'}`} className="w-8 h-8 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white ring-1 ring-gray-200">
                                                {assigneeInitials}
                                            </div>
                                        </div>
                                        
                                        {isBlocked && (
                                            <div className="flex items-center gap-1.5 text-amber-600 text-[10px] font-bold pt-2 mt-2 border-t border-amber-100">
                                                <LinkIcon size={12} />
                                                <span>BLOCKED</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                    </div>
                </div>
            ))}
        </div>
      ) : (
        <div className="bg-white rounded-[40px] border border-gray-200 shadow-sm overflow-hidden">
          {selectedTaskIds.size > 0 && <div className="p-4 bg-blue-50 border-b border-blue-100 flex items-center gap-6 text-xs font-bold"><p>{selectedTaskIds.size} selected</p><select onChange={e => e.target.value && handleBatchUpdate({ assignedToId: e.target.value })} className="bg-transparent"><option value="">Assign to...</option>{team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select><select onChange={e => e.target.value && handleBatchUpdate({ status: e.target.value as ColumnType })} className="bg-transparent"><option value="">Change status...</option>{columns.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select><button onClick={handleBatchDelete} className="text-red-600 ml-auto">Delete</button></div>}
          <table className="w-full text-left text-xs">
            <thead className="text-gray-400 font-bold uppercase tracking-wider bg-gray-50/50"><tr><th className="p-4 w-10"><input type="checkbox" onChange={e => setSelectedTaskIds(e.target.checked ? new Set(processedTasks.map(t => t.id)) : new Set())} /></th><th className="p-4">Task</th><th className="p-4">Assignee</th><th className="p-4">Client</th><th className="p-4">Due Date</th><th className="p-4">Status</th><th className="p-4"></th></tr></thead>
            <tbody>{processedTasks.map(t => { 
                const isBlocked = isTaskBlocked(t, tasks); 
                const { icon: PrioIcon, text, bg } = priorityStyles[t.priority];
                return <tr key={t.id} className={`border-t border-gray-100 ${selectedTaskIds.has(t.id) ? 'bg-blue-50' : ''} ${isBlocked ? 'opacity-50' : ''}`}>
                  <td className="p-4"><input type="checkbox" checked={selectedTaskIds.has(t.id)} onChange={() => { const newSet = new Set(selectedTaskIds); newSet.has(t.id) ? newSet.delete(t.id) : newSet.add(t.id); setSelectedTaskIds(newSet); }}/></td>
                  <td className="p-4 font-bold text-gray-800">
                    <div className="flex items-center gap-3">
                      <span>{t.title}</span>
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${bg} ${text}`}>
                          <PrioIcon size={12} />
                          {t.priority}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">{getMemberName(t.assignedToId)}</td>
                  <td className="p-4 text-gray-500 font-medium">{getClientName(t.clientId || '')}</td>
                  <td className="p-4 text-gray-500">{t.dueDate}</td>
                  <td className="p-4"><span className={`px-2 py-1 rounded text-[10px] font-bold ${statusStyles[t.status]}`}>{t.status.replace('_', ' ')}</span></td>
                  <td className="p-4 text-right">{isBlocked && <span title="Blocked by another task"><LinkIcon size={14} className="text-amber-500" /></span>}</td>
                </tr> 
            })}</tbody>
          </table>
        </div>
      )}

      {isAdding && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in"><div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl mx-4 overflow-hidden animate-in zoom-in-95"><div className="p-8 border-b border-gray-100 flex justify-between items-center"><div className="space-y-1"><h3 className="text-2xl font-black text-gray-900">New Workflow</h3><p className="text-sm text-gray-500">Create and assign a new statutory or advisory task.</p></div><button onClick={() => setIsAdding(false)} className="p-2 text-gray-400 hover:text-black rounded-full transition-colors"><X size={20}/></button></div><form onSubmit={handleCreateTask} className="p-10 space-y-8"><div className="space-y-2"><label className="text-xs font-bold text-gray-500">Task Title *</label><input value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 font-bold outline-none" required/></div><div className="grid grid-cols-2 gap-6"><div className="space-y-2"><label className="text-xs font-bold text-gray-500">Assign To *</label><select value={newTask.assignedToId} onChange={e => setNewTask({...newTask, assignedToId: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 font-bold outline-none" required><option value="">Select associate...</option>{team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div><div className="space-y-2"><label className="text-xs font-bold text-gray-500">Client</label><select value={newTask.clientId} onChange={e => setNewTask({...newTask, clientId: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 font-bold outline-none"><option value="">Internal Task</option>{clients.map(c => <option key={c.id} value={c.id}>{getClientName(c.id)}</option>)}</select></div></div><div className="grid grid-cols-3 gap-6"><div className="space-y-2"><label className="text-xs font-bold text-gray-500">Due Date</label><input type="date" value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 font-bold outline-none"/></div><div className="space-y-2"><label className="text-xs font-bold text-gray-500">Priority</label><select value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value as any})} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 font-bold outline-none"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div><div className="space-y-2"><label className="text-xs font-bold text-gray-500">Reminder</label><select value={newTask.reminder} onChange={e => setNewTask({...newTask, reminder: e.target.value as any})} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 font-bold outline-none"><option value="none">No Reminder</option><option value="1d">1 Day Before</option><option value="3d">3 Days Before</option><option value="1w">1 Week Before</option></select></div></div><div className="space-y-2"><label className="text-xs font-bold text-gray-500">Dependencies</label><select multiple value={newTask.dependsOn} onChange={e => setNewTask({...newTask, dependsOn: Array.from(e.target.selectedOptions, option => option.value)})} className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 font-bold outline-none h-24"><option value="" disabled>Select prerequisite tasks...</option>{tasks.filter(t => t.status !== 'completed').map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></div><div className="pt-6 flex justify-end gap-4"><button type="button" onClick={() => setIsAdding(false)} className="px-6 py-3 bg-gray-100 rounded-xl font-bold">Cancel</button><button type="submit" className="px-6 py-3 bg-blue-900 text-white rounded-xl font-bold">Create Workflow</button></div></form></div></div>}
    </div>
  );
};
