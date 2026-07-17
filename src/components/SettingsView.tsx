import React, { useState, useEffect } from 'react';
import { 
  User, Link2, Shield, Bell, HelpCircle, LogOut, Sun, Moon, 
  Check, Save, Globe, Eye, EyeOff, Sparkles, Key, AlertTriangle, 
  RefreshCw 
} from 'lucide-react';
import { UserProfile, ConnectedService, ApiSettings } from '../types';
import { getApiSettings, saveApiSettings } from '../services/api';

interface SettingsViewProps {
  profile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogout: () => void;
}

export default function SettingsView({ 
  profile, 
  onUpdateProfile, 
  theme, 
  onToggleTheme, 
  onLogout 
}: SettingsViewProps) {
  
  // Profile edit states
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone || '');
  const [company, setCompany] = useState(profile.company || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAvatarUrl(profile.avatarUrl || '');
    setName(profile.name);
    setPhone(profile.phone || '');
    setCompany(profile.company || '');
  }, [profile]);

  // REST Backend configs
  const [backendUrl, setBackendUrl] = useState('');
  const [useCustomBackend, setUseCustomBackend] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  // Connected Services statuses (mock status storage)
  const [services, setServices] = useState<ConnectedService[]>([
    { id: 'gmail', name: 'Gmail', connected: true, accountEmail: 'glyhszadh@gmail.com', icon: '📬', status: 'active' },
    { id: 'calendar', name: 'Google Calendar', connected: true, accountEmail: 'glyhszadh@gmail.com', icon: '🗓️', status: 'active' },
    { id: 'drive', name: 'Google Drive', connected: false, icon: '💾', status: 'inactive' },
    { id: 'notion', name: 'Notion Workspace', connected: true, accountEmail: 'Nova Labs Sync', icon: '📓', status: 'active' },
    { id: 'telegram', name: 'Telegram Bot', connected: false, icon: '✈️', status: 'inactive' },
    { id: 'whatsapp', name: 'WhatsApp Business', connected: false, icon: '💬', status: 'inactive' }
  ]);

  useEffect(() => {
    // Load local storage API options
    const s = getApiSettings();
    setBackendUrl(s.backendUrl);
    setUseCustomBackend(s.useCustomBackend);
    setApiKey(s.apiKey || '');
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await onUpdateProfile({ name, phone, company, avatarUrl });
      setProfileMsg('Profile synchronized successfully.');
      setTimeout(() => setProfileMsg(null), 3000);
    } catch (err: any) {
      setProfileMsg('Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveApiSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg(null);
    try {
      saveApiSettings({
        backendUrl: backendUrl.trim(),
        useCustomBackend,
        apiKey: apiKey.trim()
      });
      setSettingsMsg('n8n REST connection updated. Hot-reloaded.');
      setTimeout(() => setSettingsMsg(null), 3000);
    } catch (err) {
      setSettingsMsg('Error caching parameters.');
    } finally {
      setSavingSettings(false);
    }
  };

  const toggleService = (id: string) => {
    setServices(prev => prev.map(srv => {
      if (srv.id === id) {
        const nextConnected = !srv.connected;
        return {
          ...srv,
          connected: nextConnected,
          status: nextConnected ? 'active' : 'inactive',
          accountEmail: nextConnected ? 'glyhszadh@gmail.com' : undefined
        };
      }
      return srv;
    }));
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950 overflow-y-auto select-none transition-colors duration-300 pb-10">
      
      {/* Header */}
      <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shrink-0 flex justify-between items-center">
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-none">Settings Panel</h3>
          <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 flex items-center">
            Configure system states, auth, and webhooks
          </span>
        </div>

        <button 
          onClick={onToggleTheme}
          title="Toggle UI Theme"
          className="p-2 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white rounded-xl transition border border-gray-100 dark:border-gray-700"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>
      </div>

      <div className="p-4 space-y-6">

        {/* API Architecture & n8n webhook setup */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-4 space-y-3.5 shadow-xs">
          <div className="flex items-center space-x-2">
            <Globe className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">REST Endpoints Architecture</h4>
          </div>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed">
            By default, Nova communicates with a sandbox Express router. Toggle below to route chats and tasks directly to your hosted **n8n or custom backend node** webhook triggers.
          </p>

          <form onSubmit={handleSaveApiSettings} className="space-y-3 pt-1">
            
            {settingsMsg && (
              <p className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 p-2 rounded-lg">{settingsMsg}</p>
            )}

            <label className="flex items-center space-x-2.5 cursor-pointer text-xs text-gray-700 dark:text-gray-300">
              <div 
                onClick={() => setUseCustomBackend(!useCustomBackend)}
                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                  useCustomBackend 
                    ? 'bg-indigo-600 border-indigo-600' 
                    : 'border-gray-300 dark:border-gray-700 bg-transparent'
                }`}
              >
                {useCustomBackend && <Check className="w-3 h-3 text-white stroke-[3px]" />}
              </div>
              <span className="font-semibold text-[11px]">Enable Custom Backend Webhooks</span>
            </label>

            {useCustomBackend && (
              <div className="space-y-3.5 pt-2 border-t border-gray-50 dark:border-gray-800/50 animate-fadeIn">
                
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Base API Server URL</label>
                  <input 
                    type="url" 
                    placeholder="https://n8n.mycompany.cloud" 
                    value={backendUrl}
                    onChange={(e) => setBackendUrl(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required={useCustomBackend}
                  />
                  <span className="text-[9px] text-gray-400 dark:text-gray-500">
                    Requests will hit: <code className="text-indigo-500">{backendUrl || '...'} /api/chat</code>
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Secret Authorization Bearer Key</label>
                  <div className="relative">
                    <input 
                      type={showApiKey ? 'text' : 'password'} 
                      placeholder="n8n_bearer_secret_token..." 
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-800 text-xs pl-3 pr-10 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition"
                    >
                      {showApiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 rounded-xl flex items-start space-x-2 text-[10px] text-rose-600 dark:text-rose-400 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Ensure your custom endpoints accept standard CORS, and match the parameters specified in the API architecture logs.
                  </span>
                </div>

              </div>
            )}

            <button
              type="submit"
              disabled={savingSettings}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-xs transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingSettings ? 'Saving...' : 'Commit REST Config'}</span>
            </button>

          </form>
        </div>

        {/* Profile Card Info */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-4 space-y-3.5 shadow-xs">
          <div className="flex items-center space-x-2">
            <User className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">User Credentials</h4>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3">
            
            <div className="flex items-center space-x-4 mb-4">
              <img 
                src={avatarUrl || profile.avatarUrl} 
                alt="Profile" 
                className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500/20"
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
              >
                Change Avatar
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setAvatarUrl(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </div>

            {profileMsg && (
              <p className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 p-2 rounded-lg">{profileMsg}</p>
            )}

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Registered Email</label>
              <input 
                type="email" 
                value={profile.email} 
                disabled 
                className="w-full bg-gray-100 dark:bg-gray-800/80 text-xs px-3 py-2.5 rounded-xl border border-transparent text-gray-500 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">User Display Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Contact Phone</label>
              <input 
                type="text" 
                placeholder="+1 (555) 123-4567"
                value={phone} 
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Organization</label>
                <input 
                  type="text" 
                  placeholder="ACME Corp"
                  value={company} 
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 text-xs px-3 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">Enterprise Plan</label>
                <input 
                  type="text" 
                  value={profile.plan || 'Standard Tier'} 
                  disabled 
                  className="w-full bg-gray-100 dark:bg-gray-800/80 text-xs px-3 py-2.5 rounded-xl border border-transparent text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-xs transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingProfile ? 'Syncing...' : 'Update Account Metadata'}</span>
            </button>

          </form>
        </div>

        {/* Connected Services List */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center space-x-2">
            <Link2 className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Connected Services</h4>
          </div>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed">
            Integration channels routed to n8n webhook processors. Turn on or off the mock bindings below:
          </p>

          <div className="divide-y divide-gray-50 dark:divide-gray-800/50 pt-1">
            {services.map(srv => (
              <div key={srv.id} className="py-3.5 flex items-center justify-between">
                <div className="flex items-center space-x-3.5 pr-2 min-w-0">
                  <span className="text-xl shrink-0">{srv.icon}</span>
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-gray-800 dark:text-gray-100 leading-none">{srv.name}</h5>
                    <span className="text-[9px] text-gray-400 dark:text-gray-500 truncate block mt-1">
                      {srv.connected ? srv.accountEmail : 'Offline / Disconnected'}
                    </span>
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={() => toggleService(srv.id)}
                  className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition ${
                    srv.connected 
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border-emerald-100 dark:border-emerald-900/30' 
                      : 'bg-gray-50 dark:bg-gray-800 text-gray-400 border-gray-100 dark:border-gray-700'
                  }`}
                >
                  {srv.connected ? 'Connected' : 'Connect'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* System Settings metadata / About */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-4 space-y-2.5 text-xs text-gray-500 dark:text-gray-400 shadow-xs">
          <h4 className="text-[10px] font-bold text-gray-900 dark:text-white uppercase tracking-wider">About Nova AI</h4>
          <p className="text-[10px] leading-relaxed">
            Nova Personal Assistant is designed for elite productivity using secure REST/OAuth and background workflow managers (n8n/Make).
          </p>
          <div className="grid grid-cols-2 gap-2 text-[9px] uppercase font-bold tracking-wider pt-2 border-t border-gray-50 dark:border-gray-800/50">
            <div>Version: <span className="text-indigo-500">v3.4.1</span></div>
            <div>Mode: <span className="text-indigo-500">REST Client</span></div>
          </div>
        </div>

        {/* Logout Trigger button */}
        <button
          onClick={onLogout}
          type="button"
          className="w-full bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 border border-rose-100 dark:border-rose-900/30 font-semibold py-3.5 rounded-2xl text-xs flex items-center justify-center space-x-2 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Revoke Session (Logout)</span>
        </button>

      </div>
    </div>
  );
}
