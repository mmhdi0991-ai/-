import React, { useState } from 'react';
import { 
  Search, Filter, Plus, Calendar, AlertCircle, Edit3, 
  Trash2, Check, CheckSquare, Clock, PlusSquare, ChevronDown, CheckCircle, RefreshCcw 
} from 'lucide-react';
import { Task } from '../types';

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (task: Partial<Task>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onToggleTaskComplete: (id: string) => Promise<void>;
  loading: boolean;
}

export default function TasksView({ 
  tasks, 
  onAddTask, 
  onDeleteTask, 
  onToggleTaskComplete,
  loading
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  
  // Creation/Edit states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [dueDate, setDueDate] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || 
                          (statusFilter === 'pending' && !task.completed) ||
                          (statusFilter === 'completed' && task.completed);
                          
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('A title is required to register tasks.');
      return;
    }

    setFormError(null);
    setSyncing(true);

    try {
      await onAddTask({
        id: editingId || undefined,
        title,
        description,
        priority,
        dueDate: dueDate || new Date().toISOString().split('T')[0],
        completed: editingId ? (tasks.find(t => t.id === editingId)?.completed || false) : false
      });

      // Clear Form on success
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setEditingId(null);
      setShowForm(false);
    } catch (err: any) {
      setFormError(err.message || 'REST Synchronization failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleStartEdit = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setShowForm(false);
    setFormError(null);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950 overflow-y-auto select-none transition-colors duration-300">
      
      {/* Header */}
      <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center shrink-0">
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-none">Task Workflow Board</h3>
          <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 flex items-center">
            {loading ? (
              <>
                <RefreshCcw className="w-2.5 h-2.5 mr-1 animate-spin text-indigo-500" />
                Syncing with n8n database...
              </>
            ) : (
              'Synced to n8n REST endpoints'
            )}
          </span>
        </div>

        <button 
          onClick={() => {
            if (showForm) {
              handleCancelForm();
            } else {
              setShowForm(true);
            }
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center space-x-1.5 shadow-sm transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Task</span>
        </button>
      </div>

      <div className="p-4 space-y-4">
        
        {/* Creation/Edit Form overlay/card */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 p-4 border border-gray-100 dark:border-gray-800 rounded-2xl space-y-3.5 shadow-xs">
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
              {editingId ? 'Modify Synced Task' : 'Create REST/n8n Task'}
            </h4>

            {formError && (
              <p className="text-[10px] p-2 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-lg">{formError}</p>
            )}

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Task Title</label>
              <input 
                type="text" 
                placeholder="Prepare API specifications..." 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Context / Action points</label>
              <textarea 
                placeholder="Include key-value notes or step instructions..." 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Priority Rating</label>
                <select 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-2.5 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Due Date</label>
                <input 
                  type="date" 
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-2.5 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button 
                type="button"
                onClick={handleCancelForm}
                className="px-3 py-2 border border-gray-100 dark:border-gray-800 rounded-lg text-xs text-gray-500 hover:text-black dark:hover:text-white transition"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={syncing}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 transition disabled:opacity-50"
              >
                {syncing ? (
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <span>{editingId ? 'Save Changes' : 'Sync Task'}</span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Filters and search panel */}
        <div className="space-y-2">
          
          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search synced tasks..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-gray-900 text-xs pl-10 pr-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition shadow-xs"
            />
          </div>

          {/* Buttons selection */}
          <div className="flex space-x-2 overflow-x-auto pb-1">
            <div className="flex bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-0.5 rounded-xl shrink-0">
              <button 
                onClick={() => setStatusFilter('all')}
                className={`text-[10px] font-bold tracking-tight px-3 py-1.5 rounded-lg transition ${statusFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-gray-500 dark:text-gray-400'}`}
              >
                All
              </button>
              <button 
                onClick={() => setStatusFilter('pending')}
                className={`text-[10px] font-bold tracking-tight px-3 py-1.5 rounded-lg transition ${statusFilter === 'pending' ? 'bg-indigo-600 text-white' : 'text-gray-500 dark:text-gray-400'}`}
              >
                Pending
              </button>
              <button 
                onClick={() => setStatusFilter('completed')}
                className={`text-[10px] font-bold tracking-tight px-3 py-1.5 rounded-lg transition ${statusFilter === 'completed' ? 'bg-indigo-600 text-white' : 'text-gray-500 dark:text-gray-400'}`}
              >
                Completed
              </button>
            </div>

            <div className="relative">
              <select 
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as any)}
                className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 px-3 py-2 text-[10px] font-bold text-gray-500 dark:text-gray-400 rounded-xl focus:outline-none"
              >
                <option value="all">Priority: All</option>
                <option value="high">High Only</option>
                <option value="medium">Medium Only</option>
                <option value="low">Low Only</option>
              </select>
            </div>
          </div>

        </div>

        {/* Task list layout */}
        <div className="space-y-2.5">
          {filteredTasks.length > 0 ? (
            filteredTasks.map(task => (
              <div 
                key={task.id} 
                className={`bg-white dark:bg-gray-900 border rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-500/30 transition group shadow-xs ${
                  task.completed ? 'border-gray-100 dark:border-gray-800/50 opacity-70' : 'border-gray-100 dark:border-gray-800'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3.5 pr-2">
                    <button 
                      onClick={() => onToggleTaskComplete(task.id)}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition shrink-0 mt-0.5 ${
                        task.completed 
                          ? 'bg-emerald-500 border-emerald-500 text-white' 
                          : 'border-gray-300 dark:border-gray-700 hover:border-indigo-500'
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                    </button>

                    <div>
                      <h4 className={`text-xs font-bold text-gray-800 dark:text-gray-100 ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className={`text-[10px] mt-1.5 leading-relaxed text-gray-500 dark:text-gray-400 whitespace-pre-line`}>
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                    task.priority === 'high' 
                      ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400' 
                      : task.priority === 'medium'
                        ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    {task.priority}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-50 dark:border-gray-800/50 flex justify-between items-center text-[10px] text-gray-400">
                  <span className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    Due: {task.dueDate}
                  </span>

                  <div className="flex space-x-1 opacity-80 group-hover:opacity-100 transition">
                    <button 
                      onClick={() => handleStartEdit(task)}
                      className="p-1.5 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-lg transition"
                      title="Edit task"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition"
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            ))
          ) : (
            <div className="py-12 text-center text-gray-400 dark:text-gray-500 text-xs flex flex-col items-center justify-center space-y-3">
              <CheckSquare className="w-10 h-10 text-gray-300 dark:text-gray-700" />
              <div>
                <p className="font-semibold">No tasks match criteria</p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">Try modifying filters or add a new task block above.</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
