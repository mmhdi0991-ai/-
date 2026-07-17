import React from 'react';
import { 
  Sparkles, Mail, CheckSquare, Calendar, ChevronRight, 
  Plus, Play, AlertCircle, FileText, CheckCircle2 
} from 'lucide-react';
import { Task, Activity, UserProfile } from '../types';

interface HomeViewProps {
  profile: UserProfile;
  tasks: Task[];
  activities: Activity[];
  onTabChange: (tab: number) => void;
  onQuickAction: (actionType: string) => void;
  onToggleTaskComplete: (taskId: string) => void;
}

export default function HomeView({ 
  profile, 
  tasks, 
  activities, 
  onTabChange, 
  onQuickAction,
  onToggleTaskComplete
}: HomeViewProps) {
  
  // Get active items
  const activeTasks = tasks.filter(t => !t.completed).slice(0, 3);
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const totalTasksCount = tasks.length;
  
  const upcomingMeetings = [
    { id: 'm1', title: 'n8n Workflow Mapping Review', time: 'Today, 2:00 PM', duration: '30m', attendees: 'Sarah J.' },
    { id: 'm2', title: 'Weekly Engineering Alignment', time: 'Tomorrow, 10:00 AM', duration: '45m', attendees: 'Team Sync' }
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950 overflow-y-auto select-none transition-colors duration-300">
      
      {/* Welcome Top Banner */}
      <div className="p-6 pb-4 flex justify-between items-center bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div>
          <span className="text-xs font-semibold tracking-wider text-gray-400 dark:text-gray-500 uppercase">DASHBOARD</span>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
            Hey, {profile.name.split(' ')[0]} 💫
          </h2>
        </div>
        <button 
          onClick={() => onTabChange(4)} // Settings Profile
          className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 dark:border-gray-800 transition"
        >
          <img 
            referrerPolicy="no-referrer"
            src={profile.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop"} 
            alt="Profile Avatar" 
            className="w-full h-full object-cover"
          />
        </button>
      </div>

      <div className="p-5 space-y-6">
        
        {/* Daily Summary Card */}
        <div className="bg-gradient-to-br from-gray-900 via-gray-950 to-black dark:from-white dark:via-gray-100 dark:to-gray-50 p-5 rounded-3xl text-white dark:text-black shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gray-800/10 dark:bg-white/20 rounded-full blur-2xl transform translate-x-8 -translate-y-8"></div>
          
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600 animate-pulse" />
            <span className="text-[10px] font-bold tracking-wider uppercase opacity-80">DAILY EXECUTIVE INTELLIGENCE</span>
          </div>

          <p className="text-sm font-medium mt-3 leading-relaxed opacity-95">
            n8n automated processes completed **{activities.filter(a => a.status === 'success').length} integrations** today. Your pending queue holds **{activeTasks.length} high-priority** tasks, and your calendar has **{upcomingMeetings.length} upcoming meetings**.
          </p>

          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-800 dark:border-gray-200/50">
            <div>
              <span className="text-[10px] uppercase tracking-wider opacity-60">STREAK</span>
              <p className="text-lg font-bold">14 Days</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider opacity-60">TASKS</span>
              <p className="text-lg font-bold">{completedTasksCount}/{totalTasksCount}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider opacity-60">INTEGRATIONS</span>
              <p className="text-lg font-bold text-emerald-400 dark:text-emerald-600">Active</p>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            
            <button 
              onClick={() => onQuickAction('ask_ai')}
              className="flex flex-col items-start p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition text-left shadow-xs"
            >
              <div className="w-8 h-8 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center mb-2.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">Ask AI</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">Chat with Nova</span>
            </button>

            <button 
              onClick={() => onQuickAction('summarize_emails')}
              className="flex flex-col items-start p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition text-left shadow-xs"
            >
              <div className="w-8 h-8 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-xl flex items-center justify-center mb-2.5">
                <Mail className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">Email Digest</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">Summarize inbox</span>
            </button>

            <button 
              onClick={() => onQuickAction('create_task')}
              className="flex flex-col items-start p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition text-left shadow-xs"
            >
              <div className="w-8 h-8 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-2.5">
                <CheckSquare className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">New Task</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">Sync to board</span>
            </button>

            <button 
              onClick={() => onQuickAction('create_meeting')}
              className="flex flex-col items-start p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition text-left shadow-xs"
            >
              <div className="w-8 h-8 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mb-2.5">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">Schedule Meet</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">n8n Google Calendar</span>
            </button>

            <button 
              onClick={() => onQuickAction('save_note')}
              className="flex flex-col items-start p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition text-left shadow-xs col-span-2 sm:col-span-1"
            >
              <div className="w-8 h-8 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center mb-2.5">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">Quick Note</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">Capture to Notion</span>
            </button>

          </div>
        </div>

        {/* Upcoming Tasks Section */}
        <div className="space-y-2.5">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Remaining Tasks ({tasks.filter(t => !t.completed).length})</h3>
            <button 
              onClick={() => onTabChange(2)} 
              className="text-xs font-semibold text-gray-400 hover:text-black dark:hover:text-white transition flex items-center"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden divide-y divide-gray-50 dark:divide-gray-800/50">
            {activeTasks.length > 0 ? (
              activeTasks.map(task => (
                <div key={task.id} className="p-3.5 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition">
                  <div className="flex items-center space-x-3 pr-4 flex-1 min-w-0">
                    <button 
                      onClick={() => onToggleTaskComplete(task.id)}
                      className="w-5 h-5 rounded-full border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-transparent"></div>
                    </button>
                    <div className="truncate">
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-100 truncate">{task.title}</p>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">Due {task.dueDate}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider ${
                    task.priority === 'high' 
                      ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400' 
                      : task.priority === 'medium'
                        ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-400 dark:text-gray-500 text-xs flex flex-col items-center justify-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 animate-bounce" />
                <p className="font-medium">Everything completed! You are fully caught up.</p>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Meetings Panel */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Upcoming Agenda</h3>
          <div className="space-y-2">
            {upcomingMeetings.map(meet => (
              <div 
                key={meet.id} 
                className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl flex justify-between items-center hover:border-gray-200 dark:hover:border-gray-700 transition"
              >
                <div className="flex items-center space-x-3.5 pr-2 min-w-0">
                  <div className="w-10 h-10 bg-gray-50 dark:bg-gray-800/50 rounded-xl flex flex-col items-center justify-center">
                    <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-100 truncate">{meet.title}</h4>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 flex items-center">
                      <span>{meet.time}</span>
                      <span className="mx-1.5">•</span>
                      <span>{meet.duration}</span>
                    </p>
                  </div>
                </div>
                <div className="flex-shrink-0 text-right">
                  <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
                    {meet.attendees}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
