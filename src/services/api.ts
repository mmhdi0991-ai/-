import { Task, Message, Activity, UserProfile, ApiSettings } from '../types';

const SETTINGS_KEY = 'nova_api_settings';

export function getApiSettings(): ApiSettings {
  const stored = localStorage.getItem(SETTINGS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // fallback
    }
  }
  return {
    backendUrl: 'https://YOUR_BACKEND_URL',
    useCustomBackend: false,
    apiKey: ''
  };
}

export function saveApiSettings(settings: ApiSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// Dynamically compute the absolute request URL based on configuration
function getRequestUrl(endpoint: string): string {
  const settings = getApiSettings();
  if (settings.useCustomBackend) {
    const base = settings.backendUrl.replace(/\/$/, '');
    return `${base}${endpoint}`;
  }
  // Local full-stack Express server API route
  return endpoint;
}

// Request headers helper (handles custom API keys if provided)
function getHeaders(): HeadersInit {
  const settings = getApiSettings();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (settings.useCustomBackend && settings.apiKey) {
    headers['Authorization'] = `Bearer ${settings.apiKey}`;
  }
  return headers;
}

export const ApiService = {
  // --- AUTH ---
  async login(email: string, password: string, rememberMe: boolean = false) {
    const url = getRequestUrl('/api/login');
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password, rememberMe }),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Authentication failed');
    }
    return response.json();
  },

  async logout() {
    const url = getRequestUrl('/api/logout');
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
      });
      return response.json();
    } catch (e) {
      return { success: true };
    }
  },

  async googleAuth() {
    const url = getRequestUrl('/api/google-auth');
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!response.ok) {
      throw new Error('Google Sign-In failed');
    }
    return response.json();
  },

  async forgotPassword(email: string) {
    const url = getRequestUrl('/api/forgot-password');
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email }),
    });
    if (!response.ok) {
      throw new Error('Password reset request failed');
    }
    return response.json();
  },

  // --- PROFILE ---
  async getProfile(): Promise<UserProfile> {
    const url = getRequestUrl('/api/profile');
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to fetch profile data');
    }
    return response.json();
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const url = getRequestUrl('/api/profile');
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(profile),
    });
    if (!response.ok) {
      throw new Error('Failed to update profile data');
    }
    const result = await response.json();
    return result.profile;
  },

  // --- TASKS ---
  async getTasks(): Promise<Task[]> {
    const url = getRequestUrl('/api/tasks');
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to load tasks');
    }
    return response.json();
  },

  async saveTask(task: Partial<Task>): Promise<Task> {
    const url = getRequestUrl('/api/tasks');
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(task),
    });
    if (!response.ok) {
      throw new Error('Failed to synchronize task');
    }
    return response.json();
  },

  async deleteTask(id: string): Promise<boolean> {
    const url = getRequestUrl(`/api/tasks/${id}`);
    const response = await fetch(url, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to delete task');
    }
    const res = await response.json();
    return !!res.success;
  },

  // --- ACTIVITY ---
  async getActivity(): Promise<Activity[]> {
    const url = getRequestUrl('/api/activity');
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to load activity feed');
    }
    return response.json();
  },

  // --- FILE UPLOAD ---
  async uploadFile(fileName: string, fileType: string, fileSize: string, base64Data: string) {
    const url = getRequestUrl('/api/upload');
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ fileName, fileType, fileSize, fileData: base64Data }),
    });
    if (!response.ok) {
      throw new Error('File upload failure');
    }
    return response.json();
  },

  // --- CHAT ---
  async sendMessage(message: string, history: Message[] = [], attachment?: any): Promise<Message> {
    const url = getRequestUrl('/api/chat');
    const response = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message, history, attachment }),
    });
    if (!response.ok) {
      throw new Error('Network dispatch error to AI Chat endpoint');
    }
    return response.json();
  }
};
