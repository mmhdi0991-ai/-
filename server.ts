import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Lazy Gemini API Client
let aiInstance: any = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

// In-Memory Database (Reset on server reboot, ideal for demonstration/sandbox sessions)
let tasks = [
  { id: '1', title: 'Prepare Q3 automation workflow specs', description: 'Draft outlines for n8n email-to-task routing.', completed: false, priority: 'high', dueDate: '2026-07-06', createdAt: new Date().toISOString() },
  { id: '2', title: 'Audit connected accounts permissions', description: 'Review Gmail and Notion access levels.', completed: true, priority: 'medium', dueDate: '2026-07-04', createdAt: new Date().toISOString() },
  { id: '3', title: 'Schedule sync with engineering team', description: 'Discuss REST endpoint mappings for Nova app.', completed: false, priority: 'low', dueDate: '2026-07-10', createdAt: new Date().toISOString() }
];

let activities = [
  { id: 'act-1', title: 'Workflow Executed Successfully', description: 'n8n workflow "Auto-Categorize Emails" processed 12 messages and flagged 2 high-priority actions.', category: 'workflow', timestamp: new Date(Date.now() - 3600 * 1000).toISOString(), status: 'success' },
  { id: 'act-2', title: 'Task Automatically Created', description: 'AI agent extracted a task: "Prepare Q3 automation workflow specs" from email by Sarah.', category: 'task', timestamp: new Date(Date.now() - 7200 * 1000).toISOString(), status: 'success' },
  { id: 'act-3', title: 'Gmail Digest Compiled', description: 'Summarized 45 newsletter subscriptions into a single premium read.', category: 'email', timestamp: new Date(Date.now() - 14400 * 1000).toISOString(), status: 'success' },
  { id: 'act-4', title: 'Calendar Sync Warning', description: 'Google Calendar API connection throttled. Re-trying automatically.', category: 'meeting', timestamp: new Date(Date.now() - 86400 * 1000).toISOString(), status: 'failed' }
];

let profile = {
  name: 'Glyph Szadh',
  email: 'glyhszadh@gmail.com',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop',
  phone: '+1 (555) 019-2834',
  company: 'Nova Labs Inc.',
  plan: 'Enterprise Pro'
};

// --- AUTH ENDPOINTS ---
app.post('/api/login', (req, res) => {
  const { email, password, rememberMe } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  // Simplified auth validation for demonstration. Accepts any valid format
  if (email.includes('@')) {
    return res.json({
      success: true,
      token: 'nova_session_token_' + Math.random().toString(36).substr(2),
      profile: {
        ...profile,
        email: email
      }
    });
  }
  return res.status(401).json({ error: 'Invalid credentials. Please use a valid email.' });
});

app.post('/api/logout', (req, res) => {
  res.json({ success: true, message: 'Successfully logged out' });
});

app.post('/api/google-auth', (req, res) => {
  res.json({
    success: true,
    token: 'google_session_token_' + Math.random().toString(36).substr(2),
    profile: {
      ...profile,
      name: 'Google User',
      email: 'user@gmail.com'
    }
  });
});

app.post('/api/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  res.json({ success: true, message: `Password reset instructions sent to ${email}` });
});

// --- PROFILE ENDPOINTS ---
app.get('/api/profile', (req, res) => {
  res.json(profile);
});

app.post('/api/profile', (req, res) => {
  profile = { ...profile, ...req.body };
  res.json({ success: true, profile });
});

// --- TASKS ENDPOINTS ---
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
  const { id, title, description, completed, priority, dueDate } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  if (id) {
    // Edit Task
    tasks = tasks.map(t => t.id === id ? { ...t, title, description, completed: !!completed, priority, dueDate } : t);
    const updated = tasks.find(t => t.id === id);
    return res.json(updated);
  } else {
    // Create Task
    const newTask = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      description: description || '',
      completed: !!completed,
      priority: priority || 'medium',
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };
    tasks.unshift(newTask);

    // Automatically append an activity trigger to demonstrate workflow engine simulation
    activities.unshift({
      id: 'act-' + Math.random().toString(36).substr(2, 5),
      title: 'Task Created from Client API',
      description: `Task "${title}" synchronized successfully with n8n and database.`,
      category: 'task',
      timestamp: new Date().toISOString(),
      status: 'success'
    });

    res.status(201).json(newTask);
  }
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const exists = tasks.find(t => t.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Task not found' });
  }
  tasks = tasks.filter(t => t.id !== id);
  res.json({ success: true, message: 'Task deleted successfully', deletedId: id });
});

// --- ACTIVITY ENDPOINTS ---
app.get('/api/activity', (req, res) => {
  res.json(activities);
});

// --- FILE UPLOAD ENDPOINT ---
app.post('/api/upload', (req, res) => {
  const { fileName, fileType, fileSize, fileData } = req.body;
  if (!fileName) {
    return res.status(400).json({ error: 'No file provided' });
  }

  // Simulate file upload logic. Returns mock CDN URI
  const mockUrl = `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&fit=crop`;
  res.json({
    success: true,
    fileName,
    fileType,
    fileSize,
    url: mockUrl
  });
});

// Helper for retries
async function generateWithRetry(ai: any, formattedContents: any, systemPrompt: string, retries = 3): Promise<any> {
  for (let i = 0; i < retries; i++) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: formattedContents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        }
      });
    } catch (error: any) {
      // Check for 503 or "high demand" errors
      const isThrottled = error.status === 503 || (error.message && error.message.includes('high demand'));
      if (isThrottled && i < retries - 1) {
        // Wait exponentially before retrying (1s, 2s, 4s...)
        const delay = Math.pow(2, i) * 1000;
        console.warn(`Gemini API busy, retrying in ${delay}ms (attempt ${i + 1}/${retries})...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}

// --- CHAT ENDPOINTS ---
app.post('/api/chat', async (req, res) => {
  const { message, history = [], attachment } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  const ai = getGeminiClient();

  if (ai) {
    try {
      // Build conversation context
      const systemPrompt = `You are Nova, an ultra-premium, modern, and concise personal AI Assistant. 
You are styled beautifully and integrated with n8n backend automations.
You have access to the user's calendars, emails, task boards, and cloud files.
Keep answers helpful, direct, and elite in quality. Use pristine Markdown typography.
Always respond as "Nova". 

Under the hood, you can mock executing workflows:
- If the user asks you to send an email, schedule a meeting, or summarize a document, say that you have initiated the appropriate n8n automation webhook and report the mock successful execution status!
- Use tables, lists, and code blocks to keep text beautiful.`;

      // Structure contents with history for Gemini API
      const formattedContents = [];
      
      // Load relevant history
      history.slice(-6).forEach((h: any) => {
        formattedContents.push({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: h.content }]
        });
      });

      // Add current parts
      const currentParts: any[] = [];
      if (attachment && attachment.url && attachment.type.startsWith('image/')) {
        // If there's an image base64
        if (attachment.base64) {
          const cleanBase64 = attachment.base64.split(',')[1] || attachment.base64;
          currentParts.push({
            inlineData: {
              mimeType: attachment.type,
              data: cleanBase64
            }
          });
        }
      }
      
      currentParts.push({ text: message });
      formattedContents.push({
        role: 'user',
        parts: currentParts
      });

      const response = await generateWithRetry(ai, formattedContents, systemPrompt);

      const textResponse = response.text || "I was unable to compile a response.";
      
      return res.json({
        role: 'assistant',
        content: textResponse,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      return res.status(500).json({ 
        error: 'Failed to generate response via Gemini API. Fallback simulation active.', 
        details: error.message 
      });
    }
  } else {
    // Elegant fallback simulation when no Gemini API Key is loaded in AI Studio Secrets
    // Mimics intelligent personal assistant behavior
    let simulatedReply = '';
    const lower = message.toLowerCase();

    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
      simulatedReply = `### Hello Glyph! 🌟

I am **Nova**, your elegant personal AI assistant. 

I see you are testing the interface! I am fully operational and simulated locally. Because you haven't bound an external n8n backend URL or loaded a \`GEMINI_API_KEY\`, I am running in **Local Sandbox Mode**.

**How can I assist you today?**
- 📋 **Check your tasks:** I can help you filter, complete, and add to your active lists.
- 📬 **Summarize emails:** Ask me to compile your recent threads.
- ⚡ **Workflow status:** Review n8n automation logs in the Activity tab.`;
    } else if (lower.includes('email') || lower.includes('summarize')) {
      simulatedReply = `### Email Summary Report 📬
*Processed by n8n Workflow #42 ("Gmail Smart-Digest")*

I've aggregated your inbox. Here is your daily curated briefing:

| Sender | Subject | Priority | AI Action Suggestion |
| :--- | :--- | :--- | :--- |
| **Sarah Jenkins** | Urgent: Q3 automation review | 🔴 High | Drafted 3 reply templates |
| **Google Calendar** | Event invitation: Sprint Retro | 🟡 Medium | Added to calendar |
| **Stripe Billing** | Subscription updated successfully | 🟢 Low | Saved receipt in Drive |

Would you like me to trigger the **Draft Replies** workflow for Sarah's email?`;
    } else if (lower.includes('task') || lower.includes('create')) {
      simulatedReply = `### Task Workflow Created! 📋

I've registered your request and triggered the **n8n Task Manager** webhook. 

**Task Details:**
- **Title:** Draft action points from chat discussion
- **Priority:** ⚡ High
- **Due Date:** Today (July 6, 2026)

*Status:* Added to your **Tasks** board successfully. You can switch to the **Tasks** tab to inspect and mark it complete!`;
    } else if (lower.includes('meeting') || lower.includes('calendar')) {
      simulatedReply = `### Calendar Workflow Triggered 🗓️

I've successfully scheduled a new appointment and dispatched Google Calendar invitations via **n8n workflow**:

- **Event:** Nova AI Integration Sync
- **Time:** Tomorrow at 2:00 PM - 2:30 PM (UTC-7)
- **Attendees:** Sarah J., Glyh Szadh
- **Video Link:** Google Meet invitation dispatched

A meeting reminder alert has been scheduled for 15 minutes prior.`;
    } else {
      simulatedReply = `### Request Received! ⚡

I've processed your message in **Sandbox Mode**:
> "${message}"

All triggers and visual components are completely interactive! If you'd like to see real-world API requests:
1. Try adding a custom task in the **Tasks** tab.
2. Trigger some of the quick action buttons on the **Home** tab.
3. Configure your custom n8n base url under **Settings > Connected Accounts**.

I am ready for any prompt you send!`;
    }

    // Add a small delay to make the typing indicator feel real
    await new Promise(resolve => setTimeout(resolve, 800));

    return res.json({
      role: 'assistant',
      content: simulatedReply,
      timestamp: new Date().toISOString()
    });
  }
});

// --- DEVELOPER / PRODUCTION INTEGRATION ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
