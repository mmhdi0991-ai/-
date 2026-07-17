import React, { useState } from 'react';
import { 
  Mail, Calendar, CheckSquare, Zap, AlertTriangle, AlertCircle, 
  CheckCircle, HelpCircle, Filter, Sparkles, Inbox, RefreshCw 
} from 'lucide-react';
import { Activity } from '../types';

interface ActivityViewProps {
  activities: Activity[];
  loading: boolean;
  onRefresh: () => void;
}

export default function ActivityView({ activities, loading, onRefresh }: ActivityViewProps) {
  const [filterCategory, setFilterCategory] = useState<'all' | 'email' | 'task' | 'meeting' | 'workflow'>('all');

  const filteredActivities = activities.filter(act => {
    if (filterCategory === 'all') return true;
    return act.category === filterCategory;
  });

  // Group activities by date (e.g., "Today", "Yesterday", "Older")
  const groupActivities = (list: Activity[]) => {
    const today: Activity[] = [];
    const yesterday: Activity[] = [];
    const older: Activity[] = [];

    const now = new Date();
    const todayStr = now.toDateString();
    
    const yesterdayDate = new Date();
    yesterdayDate.setDate(now.getDate() - 1);
    const yesterdayStr = yesterdayDate.toDateString();

    list.forEach(item => {
      const date = new Date(item.timestamp);
      const dateStr = date.toDateString();

      if (dateStr === todayStr) {
        today.push(item);
      } else if (dateStr === yesterdayStr) {
        yesterday.push(item);
      } else {
        older.push(item);
      }
    });

    return { today, yesterday, older };
  };

  const { today, yesterday, older } = groupActivities(filteredActivities);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'email':
        return <Mail className="w-4 h-4 text-sky-500" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-emerald-500" />;
      case 'meeting':
        return <Calendar className="w-4 h-4 text-amber-500" />;
      case 'workflow':
        return <Zap className="w-4 h-4 text-indigo-500" />;
      default:
        return <HelpCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusIndicator = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500/10" />;
      case 'failed':
        return <AlertTriangle className="w-3.5 h-3.5 text-rose-500 fill-rose-500/10" />;
      default:
        return <AlertCircle className="w-3.5 h-3.5 text-amber-500 fill-amber-500/10" />;
    }
  };

  const getCategoryBg = (category: string) => {
    switch (category) {
      case 'email': return 'bg-sky-50 dark:bg-sky-950/40 border-sky-100 dark:border-sky-900/30';
      case 'task': return 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-100 dark:border-emerald-900/30';
      case 'meeting': return 'bg-amber-50 dark:bg-amber-950/40 border-amber-100 dark:border-amber-900/30';
      case 'workflow': return 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-100 dark:border-indigo-900/30';
      default: return 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-800';
    }
  };

  const renderActivityList = (list: Activity[]) => {
    return list.map(act => (
      <div 
        key={act.id}
        className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl flex items-start space-x-3.5 hover:border-indigo-500/30 transition shadow-xs"
      >
        {/* Category Box Icon */}
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${getCategoryBg(act.category)}`}>
          {getCategoryIcon(act.category)}
        </div>

        {/* Content detail */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-800 dark:text-gray-100 truncate pr-2">{act.title}</h4>
            <span className="shrink-0">{getStatusIndicator(act.status)}</span>
          </div>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed whitespace-pre-wrap">{act.description}</p>
          <div className="flex items-center justify-between mt-3 text-[9px] text-gray-400 uppercase tracking-wider font-semibold">
            <span>{act.category} Integration</span>
            <span>{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950 overflow-y-auto select-none transition-colors duration-300">
      
      {/* Header */}
      <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center shrink-0">
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-none">Automation Activity</h3>
          <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 flex items-center">
            Log of automated n8n system executions
          </span>
        </div>

        <button 
          onClick={onRefresh}
          disabled={loading}
          className="p-2 text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-500' : ''}`} />
        </button>
      </div>

      <div className="p-4 space-y-5">
        
        {/* Horizontal filters */}
        <div className="flex space-x-1.5 overflow-x-auto pb-1 shrink-0">
          {[
            { id: 'all', label: 'All Log' },
            { id: 'email', label: 'Emails' },
            { id: 'task', label: 'Tasks' },
            { id: 'meeting', label: 'Agenda' },
            { id: 'workflow', label: 'n8n Workflows' }
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => setFilterCategory(btn.id as any)}
              className={`text-[10px] font-bold tracking-tight px-3 py-1.5 rounded-xl transition whitespace-nowrap border ${
                filterCategory === btn.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 border-gray-100 dark:border-gray-800'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* List Content */}
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center text-gray-400 dark:text-gray-500 text-xs flex flex-col items-center justify-center space-y-3">
            <Inbox className="w-10 h-10 text-gray-300 dark:text-gray-700" />
            <div>
              <p className="font-semibold">No telemetry log found</p>
              <p className="text-[10px] text-gray-400 mt-0.5">No activities matching this filter have run.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Today Group */}
            {today.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-[10px] font-bold text-indigo-500 tracking-wider uppercase">Today</h4>
                <div className="space-y-2.5">
                  {renderActivityList(today)}
                </div>
              </div>
            )}

            {/* Yesterday Group */}
            {yesterday.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 tracking-wider uppercase">Yesterday</h4>
                <div className="space-y-2.5">
                  {renderActivityList(yesterday)}
                </div>
              </div>
            )}

            {/* Older Group */}
            {older.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 tracking-wider uppercase">Older Logs</h4>
                <div className="space-y-2.5">
                  {renderActivityList(older)}
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
