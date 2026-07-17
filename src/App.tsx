import React, { useState, useEffect } from 'react';
import { 
  Shield, Check, Bot, Sparkles, Activity as ActivityIcon, Globe, Zap, Mail, 
  Calendar, CheckSquare, Bell, ChevronRight, HelpCircle, Laptop, ArrowRight 
} from 'lucide-react';
import { Task, Message, Activity, UserProfile, AppNotification } from './types';
import { ApiService } from './services/api';

import AuthView from './components/AuthView';
import HomeView from './components/HomeView';
import ChatView from './components/ChatView';
import TasksView from './components/TasksView';
import ActivityView from './components/ActivityView';
import SettingsView from './components/SettingsView';

export default function App() {
  // Global States
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('nova_auth_token'));
  const [profile, setProfile] = useState<UserProfile>(() => {
    const cached = localStorage.getItem('nova_user_profile');
    return cached ? JSON.parse(cached) : {
      name: 'Glyph Szadh',
      email: 'glyhszadh@gmail.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop',
      company: 'Nova Labs Inc.',
      plan: 'Enterprise Pro'
    };
  });

  const [activeTab, setActiveTab] = useState<number>(0); // 0=Home, 1=Chat, 2=Tasks, 3=Activity, 4=Settings
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('nova_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    const hour = new Date().getHours();
    return (hour >= 6 && hour < 18) ? 'light' : 'dark';
  });
  
  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('nova_theme', next);
      return next;
    });
  };
  
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [toasts, setToasts] = useState<AppNotification[]>([]);

  // Push notifications triggers queue
  const mockNotificationTriggers = [
    { title: 'New Email Summary Compiled 📬', body: 'n8n workflow triggered: Sarah Jenkins thread summarized with high-priority actions.', type: 'email' },
    { title: 'Workflow Executed Successfully ⚡', body: 'Automation workflow #14 "Auto-Archive Attachments" synced 4 files to Drive.', type: 'workflow' },
    { title: 'Meeting Slot Reserved 🗓️', body: 'Google Calendar scheduled meeting "n8n API Mapping Review" for today 2:00 PM.', type: 'meeting' },
    { title: 'AI Assistant Completed Task ✅', body: 'Nova marked "Audit connected accounts permissions" as completed from Sarah\'s input.', type: 'task' }
  ];

  // Initialize data on boot
  useEffect(() => {
    // Propagate theme classes to HTML document root and body
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // Load and refresh tasks + activities periodically or on credentials update
  useEffect(() => {
    if (authToken) {
      syncDatabase();
    }
  }, [authToken]);

  // Automatically trigger a premium system notification toast after 6 seconds of session start to show real push alerts
  useEffect(() => {
    if (authToken) {
      const timer = setTimeout(() => {
        triggerNotification();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [authToken]);

  const syncDatabase = async () => {
    setLoadingTasks(true);
    setLoadingActivities(true);
    try {
      const fetchedTasks = await ApiService.getTasks();
      const fetchedActivities = await ApiService.getActivity();
      setTasks(fetchedTasks);
      setActivities(fetchedActivities);
    } catch (err) {
      console.warn("Could not synchronize API endpoints. Using local fallback schemas.");
    } finally {
      setLoadingTasks(false);
      setLoadingActivities(false);
    }
  };

  const triggerNotification = () => {
    const randomTrigger = mockNotificationTriggers[Math.floor(Math.random() * mockNotificationTriggers.length)];
    const newAlert: AppNotification = {
      id: Math.random().toString(36).substr(2, 5),
      title: randomTrigger.title,
      body: randomTrigger.body,
      timestamp: new Date().toISOString(),
      read: false,
      type: randomTrigger.type as any
    };

    // Append to toast state
    setToasts(prev => [newAlert, ...prev].slice(0, 3));
    
    // Auto insert an activity event to reflect synchronization
    const newActivity: Activity = {
      id: 'act-' + Math.random().toString(36).substr(2, 5),
      title: randomTrigger.title,
      description: randomTrigger.body,
      category: randomTrigger.type as any,
      timestamp: new Date().toISOString(),
      status: 'success'
    };
    setActivities(prev => [newActivity, ...prev]);

    // Automatically remove toast after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newAlert.id));
    }, 5000);
  };

  // --- ACTIONS ---
  const handleLoginSuccess = (token: string, userProfile: UserProfile) => {
    localStorage.setItem('nova_auth_token', token);
    localStorage.setItem('nova_user_profile', JSON.stringify(userProfile));
    setAuthToken(token);
    setProfile(userProfile);
    setActiveTab(0); // Go home
  };

  const handleLogout = () => {
    localStorage.removeItem('nova_auth_token');
    localStorage.removeItem('nova_user_profile');
    setAuthToken(null);
    setMessages([]);
    setActiveTab(0);
  };

  const handleUpdateProfile = async (updated: Partial<UserProfile>) => {
    const nextProfile = { ...profile, ...updated };
    try {
      localStorage.setItem('nova_user_profile', JSON.stringify(nextProfile));
    } catch (e) {
      console.error("Failed to save profile to localStorage", e);
    }
    setProfile(nextProfile);
    try {
      await ApiService.updateProfile(updated);
    } catch (e) {
      // safe fallback
    }
  };

  // Task controllers
  const handleAddTask = async (taskPayload: Partial<Task>) => {
    try {
      const response = await ApiService.saveTask(taskPayload);
      if (taskPayload.id) {
        // Edit Mode
        setTasks(prev => prev.map(t => t.id === taskPayload.id ? response : t));
      } else {
        // Create Mode
        setTasks(prev => [response, ...prev]);
      }
    } catch (err) {
      // Mock sandbox fallback state if API fails
      const mockTask: Task = {
        id: taskPayload.id || Math.random().toString(36).substr(2, 9),
        title: taskPayload.title || 'Untitled Sandbox Task',
        description: taskPayload.description || '',
        completed: taskPayload.completed || false,
        priority: taskPayload.priority || 'medium',
        dueDate: taskPayload.dueDate || new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      };
      if (taskPayload.id) {
        setTasks(prev => prev.map(t => t.id === taskPayload.id ? mockTask : t));
      } else {
        setTasks(prev => [mockTask, ...prev]);
      }
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await ApiService.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      // Sandbox fallback delete
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleToggleTaskComplete = async (id: string) => {
    const target = tasks.find(t => t.id === id);
    if (!target) return;

    const nextCompleted = !target.completed;
    
    // Instant UI state update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: nextCompleted } : t));

    try {
      await ApiService.saveTask({
        ...target,
        completed: nextCompleted
      });
    } catch (err) {
      // Fallback works as we already updated state
    }
  };

  // Home Quick Action Route handlers
  const handleQuickAction = (actionType: string) => {
    switch (actionType) {
      case 'ask_ai':
        setActiveTab(1); // Go to Chat
        break;
      case 'summarize_emails':
        setActiveTab(1); // Go to Chat
        setMessages(prev => [
          ...prev, 
          { id: Math.random().toString(36).substr(2, 5), role: 'user', content: 'Summarize my unread emails for today please.', timestamp: new Date().toISOString() },
          { 
            id: Math.random().toString(36).substr(2, 5), 
            role: 'assistant', 
            content: `### Daily Email Briefing 📬\n*Processed via n8n integration webhook #42*\n\nHere is your synthesized briefing:\n\n* 🔴 **Sarah Jenkins** (10:15 AM): Requesting an urgent review of the Q3 automation workflow specs. *Drafted 3 potential answers.*\n* 🟡 **Google Calendar** (8:00 AM): Notification regarding conflict slot in Sprint Review tomorrow.\n* 🟢 **Stripe Admin** (Yesterday): Completed monthly subscription renewal audit.\n\n*Would you like me to trigger the draft reply automation for Sarah?*`, 
            timestamp: new Date().toISOString() 
          }
        ]);
        break;
      case 'create_task':
        setActiveTab(2); // Go to Tasks Tab
        break;
      case 'create_meeting':
        setActiveTab(1); // Chat instructions trigger
        setMessages(prev => [
          ...prev,
          { id: Math.random().toString(36).substr(2, 5), role: 'user', content: 'Schedule a sync with Sarah J. for this afternoon.', timestamp: new Date().toISOString() },
          {
            id: Math.random().toString(36).substr(2, 5),
            role: 'assistant',
            content: `### Calendar Dispatch Successful 🗓️\n\nI've integrated with Google Calendar via **n8n REST workflow**:\n\n- **Event:** n8n API Architecture Alignment\n- **Attendees:** Sarah Jenkins, Glyph Szadh\n- **Time Slot:** Today at 2:00 PM - 2:30 PM (UTC-7)\n- **Meeting Link:** Google Meet invitation delivered successfully.\n\nMeeting reminder set.`,
            timestamp: new Date().toISOString()
          }
        ]);
        break;
      case 'save_note':
        setActiveTab(1);
        setMessages(prev => [
          ...prev,
          { id: Math.random().toString(36).substr(2, 5), role: 'user', content: 'Save this scratchpad: Sync server on port 3000 mapping /api REST parameters.', timestamp: new Date().toISOString() },
          {
            id: Math.random().toString(36).substr(2, 5),
            role: 'assistant',
            content: `### Scratchpad Captured 📓\n\nI have transmitted your note safely to your connected **Notion Workspace**:\n\n* **Database Page:** Nova Developer Notes\n* **Content:** "Sync server on port 3000 mapping /api REST parameters"\n* **Sync Status:** Success (n8n Webhook Status 200)`,
            timestamp: new Date().toISOString()
          }
        ]);
        break;
    }
  };

  // Rendering active tabs in the smartphone emulator
  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return (
          <HomeView 
            profile={profile}
            tasks={tasks}
            activities={activities}
            onTabChange={setActiveTab}
            onQuickAction={handleQuickAction}
            onToggleTaskComplete={handleToggleTaskComplete}
          />
        );
      case 1:
        return (
          <ChatView 
            messages={messages}
            onAddMessage={(msg) => setMessages(prev => [...prev, msg])}
            onClearHistory={() => setMessages([])}
            onSetMessages={(msgs) => setMessages(msgs)}
          />
        );
      case 2:
        return (
          <TasksView 
            tasks={tasks}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onToggleTaskComplete={handleToggleTaskComplete}
            loading={loadingTasks}
          />
        );
      case 3:
        return (
          <ActivityView 
            activities={activities}
            loading={loadingActivities}
            onRefresh={syncDatabase}
          />
        );
      case 4:
        return (
          <SettingsView 
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            theme={theme}
            onToggleTheme={toggleTheme}
            onLogout={handleLogout}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div id="app_root" className={`min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-50 font-sans p-2 sm:p-4 md:p-8 flex items-center justify-center overflow-x-hidden selection:bg-indigo-500/30 selection:text-indigo-200`}>
      
      {/* Toast Push Notification Overlay */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className="p-3.5 bg-zinc-900 border border-zinc-800 text-slate-100 rounded-2xl shadow-2xl flex items-start space-x-3 pointer-events-auto transform transition-all duration-300 translate-y-0 animate-slideDown"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center shrink-0 border border-indigo-500/25">
              <Bell className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="text-[11px] font-bold text-slate-100 leading-none">{toast.title}</h5>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">{toast.body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Geometric Balance layout structure */}
      <div className="grid grid-cols-12 gap-4 lg:gap-8 w-full max-w-7xl items-stretch py-4">
        
        {/* Left Column: System Info and Badges (Visible on Medium screens+) */}
        <div id="left_sidebar" className="hidden md:flex md:col-span-3 flex-col justify-between py-2.5">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(79,70,229,0.3)]">
                <Bot className="w-5.5 h-5.5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-white leading-none">NOVA <span className="text-indigo-500 font-extrabold text-[10px] tracking-widest uppercase ml-1 border border-indigo-500/30 px-1 rounded">REST</span></h1>
                <p className="text-[9px] text-zinc-500 mt-1 uppercase tracking-wider font-semibold">AI PERSONAL COPILOT</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="p-3.5 bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-2">
                <p className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold">Backend Webhook Gateway</p>
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  n8n Server Status Active
                </div>
              </div>
              
              <div className="p-3.5 bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-2">
                <p className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold">Active System Links</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-zinc-400 rounded">Gmail Inbox</span>
                  <span className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-zinc-400 rounded">Calendar Sync</span>
                  <span className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-zinc-400 rounded">Notion API</span>
                  <span className="px-2 py-1 bg-zinc-900 border border-zinc-800 text-[9px] font-bold text-zinc-400 rounded">Drive CDN</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl space-y-2.5">
            <span className="text-[9px] font-bold tracking-widest text-indigo-400 uppercase">Live Intelligence Brief</span>
            <p className="text-xs text-indigo-200/90 leading-relaxed italic">
              "Nova analyzed 14 emails this morning. Extracted 2 task actions and completed 1 Google Meet calendar reservation automatically."
            </p>
          </div>
        </div>

        {/* Middle Column: Simulator Viewport wrapper */}
        <div id="middle_viewport" className="col-span-12 md:col-span-5 flex justify-center items-center">
          
          {/* Smartphone device frame */}
          <div className="w-[365px] h-[680px] bg-white dark:bg-[#121214] rounded-[48px] border-[8px] border-zinc-200 dark:border-zinc-800 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] overflow-hidden relative flex flex-col">
            
            {/* Top Ear Speaker bezel notch */}
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-28 h-4 bg-zinc-800 rounded-full z-30 flex items-center justify-center">
              <div className="w-10 h-1 bg-zinc-900 rounded-full"></div>
            </div>

            {/* Simulated Smartphone Status Bar */}
            <div className="h-10 flex items-center justify-between px-7 pt-4 text-[11px] font-bold text-zinc-400 shrink-0 select-none z-20">
              <span>9:41 AM</span>
              <div className="flex gap-1.5 items-center">
                <Globe className="w-3.5 h-3.5 text-zinc-500" />
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                </div>
              </div>
            </div>

            {/* Dynamic Content Frame wrapper */}
            <div className="flex-1 overflow-hidden relative">
              {authToken ? (
                renderTabContent()
              ) : (
                <AuthView onLoginSuccess={handleLoginSuccess} />
              )}
            </div>

            {/* Bottom Smartphone Navigation Bar (rendered only if authenticated) */}
            {authToken && (
              <div className="h-18 bg-white dark:bg-[#121214] border-t border-gray-100 dark:border-zinc-800/80 flex items-center justify-around px-2 shrink-0 z-10">
                <button 
                  onClick={() => setActiveTab(0)}
                  className={`flex flex-col items-center gap-1 transition ${activeTab === 0 ? 'text-indigo-600 dark:text-indigo-500' : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'}`}
                >
                  <Bot className="w-5.5 h-5.5" />
                  <span className="text-[8px] font-bold uppercase tracking-wider">Home</span>
                </button>
                <button 
                  onClick={() => setActiveTab(1)}
                  className={`flex flex-col items-center gap-1 transition ${activeTab === 1 ? 'text-indigo-600 dark:text-indigo-500' : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'}`}
                >
                  <Sparkles className="w-5.5 h-5.5" />
                  <span className="text-[8px] font-bold uppercase tracking-wider">AI Chat</span>
                </button>
                <button 
                  onClick={() => setActiveTab(2)}
                  className={`flex flex-col items-center gap-1 transition ${activeTab === 2 ? 'text-indigo-600 dark:text-indigo-500' : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'}`}
                >
                  <CheckSquare className="w-5.5 h-5.5" />
                  <span className="text-[8px] font-bold uppercase tracking-wider">Tasks</span>
                </button>
                <button 
                  onClick={() => setActiveTab(3)}
                  className={`flex flex-col items-center gap-1 transition ${activeTab === 3 ? 'text-indigo-600 dark:text-indigo-500' : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'}`}
                >
                  <ActivityIcon className="w-5.5 h-5.5" />
                  <span className="text-[8px] font-bold uppercase tracking-wider">Activity</span>
                </button>
                <button 
                  onClick={() => setActiveTab(4)}
                  className={`flex flex-col items-center gap-1 transition ${activeTab === 4 ? 'text-indigo-600 dark:text-indigo-500' : 'text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300'}`}
                >
                  <Shield className="w-5.5 h-5.5" />
                  <span className="text-[8px] font-bold uppercase tracking-wider">Settings</span>
                </button>
              </div>
            )}

          </div>

        </div>

        {/* Right Column: Analytics & API Graphs (Visible on Large screens+) */}
        <div id="right_sidebar" className="hidden lg:flex lg:col-span-4 flex-col justify-between py-2.5">
          
          {/* Productivity Gauge Card */}
          <div className="space-y-4">
            <div>
              <h3 className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase mb-3">Today's Productivity Score</h3>
              <div className="flex items-end gap-1.5">
                <span className="text-4xl font-extrabold text-white leading-none">88</span>
                <span className="text-emerald-500 text-xs font-bold mb-1">+14%</span>
              </div>
              
              <div className="w-full h-1.5 bg-zinc-900 rounded-full mt-4">
                <div className="w-[88%] h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full shadow-[0_0_12px_rgba(99,102,241,0.6)]"></div>
              </div>
            </div>

            {/* Trigger alert manual trigger */}
            <button 
              onClick={triggerNotification}
              className="w-full bg-[#121214] hover:bg-zinc-800/80 border border-zinc-800 text-xs py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition"
            >
              <Bell className="w-4 h-4 text-amber-500" />
              <span>Simulate push alert trigger</span>
            </button>
          </div>

          {/* Quick Telemetry feed */}
          <div className="space-y-3.5 my-6">
            <h3 className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">n8n Execution Logs</h3>
            <div className="space-y-3">
              <div className="flex gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Gmail Digest Dispatched</p>
                  <p className="text-[10px] text-zinc-500">Completed automatically • 12m ago</p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Task Synced to Notion</p>
                  <p className="text-[10px] text-zinc-500">Status code 201 • 35m ago</p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-sky-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">CEO Reply Draft Saved</p>
                  <p className="text-[10px] text-zinc-500">Gemini generative agent • 2h ago</p>
                </div>
              </div>
            </div>
          </div>

          {/* API Health chart */}
          <div className="p-5 rounded-3xl border border-zinc-800 bg-[#121214] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-zinc-400 tracking-wider">REST API LATENCY</span>
              <span className="text-[9px] text-emerald-500 font-extrabold bg-emerald-500/10 px-1.5 py-0.5 rounded">OPTIMAL</span>
            </div>
            
            <div className="flex gap-1.5 h-10 items-end">
              <div className="flex-1 bg-emerald-500/25 h-[60%] rounded-sm hover:bg-emerald-500 transition-colors cursor-pointer" title="60ms"></div>
              <div className="flex-1 bg-emerald-500/25 h-[80%] rounded-sm hover:bg-emerald-500 transition-colors cursor-pointer" title="80ms"></div>
              <div className="flex-1 bg-emerald-500/25 h-[70%] rounded-sm hover:bg-emerald-500 transition-colors cursor-pointer" title="70ms"></div>
              <div className="flex-1 bg-emerald-500/25 h-[90%] rounded-sm hover:bg-emerald-500 transition-colors cursor-pointer" title="90ms"></div>
              <div className="flex-1 bg-emerald-500/25 h-[40%] rounded-sm hover:bg-emerald-500 transition-colors cursor-pointer" title="40ms"></div>
              <div className="flex-1 bg-emerald-500 h-[100%] rounded-sm hover:bg-emerald-400 transition-colors cursor-pointer" title="120ms"></div>
            </div>
            
            <p className="text-[10px] text-zinc-500 leading-none">
              Client latency response average: <span className="text-zinc-300 font-semibold">142ms</span>
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
