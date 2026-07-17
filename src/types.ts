export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  createdAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachment?: {
    name: string;
    type: string;
    size: string;
    url: string;
  };
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: 'email' | 'task' | 'meeting' | 'workflow' | 'system';
  timestamp: string;
  status: 'success' | 'pending' | 'failed';
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl?: string;
  phone?: string;
  company?: string;
  plan?: string;
}

export interface ConnectedService {
  id: 'gmail' | 'calendar' | 'drive' | 'telegram' | 'whatsapp' | 'notion';
  name: string;
  connected: boolean;
  accountEmail?: string;
  icon: string;
  status: 'active' | 'inactive' | 'error';
}

export interface ApiSettings {
  backendUrl: string;
  useCustomBackend: boolean;
  apiKey?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  type: 'email' | 'task' | 'meeting' | 'workflow';
}
