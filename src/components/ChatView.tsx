import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Bot, User, Mic, Paperclip, Copy, RotateCcw, 
  CornerDownLeft, Trash2, ShieldAlert, Sparkles, Image, Check 
} from 'lucide-react';
import { Message } from '../types';
import { ApiService } from '../services/api';

interface ChatViewProps {
  messages: Message[];
  onAddMessage: (msg: Message) => void;
  onClearHistory: () => void;
  onSetMessages: (msgs: Message[]) => void;
}

export default function ChatView({ 
  messages, 
  onAddMessage, 
  onClearHistory,
  onSetMessages
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [voiceActive, setVoiceActive] = useState(false);
  const [attachment, setAttachment] = useState<{
    name: string;
    type: string;
    size: string;
    url: string;
    base64?: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const recognitionRef = useRef<any>(null);
  const simulatedIntervalRef = useRef<any>(null);
  const inputRef = useRef(input);

  // Keep inputRef updated to prevent stale closures
  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  // Clean up any pending speech services on component unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (simulatedIntervalRef.current) {
        clearInterval(simulatedIntervalRef.current);
      }
    };
  }, []);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText !== undefined ? customText : input;
    if (!textToSend.trim() && !attachment) return;

    const userText = textToSend;
    const currentAttachment = attachment;
    
    // Reset inputs immediately
    setInput('');
    setAttachment(null);

    const userMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content: userText || `Uploaded file: ${currentAttachment?.name}`,
      timestamp: new Date().toISOString(),
      attachment: currentAttachment ? {
        name: currentAttachment.name,
        type: currentAttachment.type,
        size: currentAttachment.size,
        url: currentAttachment.url
      } : undefined
    };

    onAddMessage(userMessage);
    setLoading(true);

    try {
      // Pass both current message and truncated message history for Gemini or the backend to parse
      const apiResponse = await ApiService.sendMessage(
        userMessage.content, 
        messages.concat(userMessage),
        currentAttachment
      );

      const assistantMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: apiResponse.content,
        timestamp: apiResponse.timestamp || new Date().toISOString()
      };

      onAddMessage(assistantMessage);
    } catch (err: any) {
      // Offline / Friendly fallback error message
      const errorMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: `### 📡 Offline or Request Failed\n\nI was unable to establish connection with the n8n backend endpoint at **POST /api/chat**.\n\n* **Status:** Offline Mode Active\n* **Action Required:** Verify network settings or n8n parameters in the Settings tab.\n\n*Click below to try again or execute retry instructions.*`,
        timestamp: new Date().toISOString()
      };
      onAddMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegenerate = async (index: number) => {
    if (loading) return;
    
    // Find last user message before this index
    let lastUserIndex = -1;
    for (let i = index - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserIndex = i;
        break;
      }
    }

    if (lastUserIndex !== -1) {
      const userMessage = messages[lastUserIndex];
      // Keep everything up to the user message, discarding subsequent items
      const truncated = messages.slice(0, lastUserIndex + 1);
      onSetMessages(truncated);
      
      setLoading(true);
      try {
        const apiResponse = await ApiService.sendMessage(
          userMessage.content,
          truncated
        );
        const assistantMessage: Message = {
          id: Math.random().toString(36).substr(2, 9),
          role: 'assistant',
          content: apiResponse.content,
          timestamp: apiResponse.timestamp || new Date().toISOString()
        };
        onSetMessages([...truncated, assistantMessage]);
      } catch (err) {
        console.error("Regeneration failed:", err);
        // Fallback error with actionable advice
        onSetMessages([...truncated, {
          id: Math.random().toString(36).substr(2, 9),
          role: 'assistant',
          content: `### ⚠️ Failed to regenerate response\n\nI was unable to connect to the backend to regenerate your request.\n\n* **Status:** Connection Failed\n* **Action Required:** Please check your network connection or verify your API settings in the **Settings** tab.`,
          timestamp: new Date().toISOString()
        }]);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    const sizeInKb = (file.size / 1024).toFixed(1) + ' KB';
    
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const uploadResult = await ApiService.uploadFile(file.name, file.type, sizeInKb, base64);
        setAttachment({
          name: file.name,
          type: file.type,
          size: sizeInKb,
          url: uploadResult.url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&fit=crop',
          base64: base64
        });
      } catch (err) {
        // Mock fallback if upload API throws or is offline
        setAttachment({
          name: file.name,
          type: file.type,
          size: sizeInKb,
          url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&fit=crop',
          base64: base64
        });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Starts real browser speech-to-text using Web Speech API (SpeechRecognition)
  const startRealVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      startSimulatedVoiceInput();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      const baseInput = inputRef.current.trim() ? inputRef.current.trim() + ' ' : '';
      let finalTranscript = '';

      recognition.onstart = () => {
        setVoiceActive(true);
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        const text = baseInput + finalTranscript + interimTranscript;
        setInput(text);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        stopVoiceInput(false);
      };

      recognition.onend = () => {
        setVoiceActive(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error('Speech recognition failed to start:', e);
      startSimulatedVoiceInput();
    }
  };

  // Graceful simulated voice fallback in environments where Web Speech API isn't permitted/supported
  const startSimulatedVoiceInput = () => {
    setVoiceActive(true);
    
    const simulatedPhrases = [
      "Summarize my unread emails from Sarah J.",
      "Schedule a workflow review session tomorrow at 2 PM",
      "Draft a follow up email regarding the API specification",
      "Check pending tasks on my Notion integration board"
    ];
    
    const randomPhrase = simulatedPhrases[Math.floor(Math.random() * simulatedPhrases.length)];
    const baseInput = inputRef.current.trim() ? inputRef.current.trim() + ' ' : '';
    
    let currentIndex = 0;
    simulatedIntervalRef.current = setInterval(() => {
      const nextChar = randomPhrase[currentIndex];
      setInput(prev => prev + nextChar);
      currentIndex++;
      if (currentIndex >= randomPhrase.length) {
        if (simulatedIntervalRef.current) {
          clearInterval(simulatedIntervalRef.current);
          simulatedIntervalRef.current = null;
        }
        setVoiceActive(false);
        // Automatically send the message when simulated dictation completes
        setTimeout(() => {
          handleSend(undefined, baseInput + randomPhrase);
        }, 300);
      }
    }, 45);
  };

  // Stops any active recording stream/interval, resets states, and dispatches the transcribed input
  const stopVoiceInput = (shouldSend = true) => {
    const textToSend = inputRef.current;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Safe catch
      }
      recognitionRef.current = null;
    }

    if (simulatedIntervalRef.current) {
      clearInterval(simulatedIntervalRef.current);
      simulatedIntervalRef.current = null;
    }

    setVoiceActive(false);

    if (shouldSend && textToSend.trim()) {
      handleSend(undefined, textToSend);
    }
  };

  // Microphone toggle state trigger
  const toggleVoiceInput = () => {
    if (voiceActive) {
      stopVoiceInput(true);
    } else {
      startRealVoiceInput();
    }
  };

  // Safe markdown style renderer
  const renderMarkdown = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, i) => {
      // Tables
      if (line.startsWith('|')) {
        const cells = line.split('|').filter(c => c.trim() !== '').map(c => c.trim());
        const isHeader = i === 0 || (lines[i-1] && lines[i-1].includes('---'));
        return (
          <div key={i} className="flex border-b border-gray-100 dark:border-gray-800 text-xs py-1.5 font-sans overflow-x-auto">
            {cells.map((cell, idx) => (
              <span key={idx} className={`flex-1 min-w-[80px] px-2 ${isHeader ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                {cell.replace(/\*\*/g, '')}
              </span>
            ))}
          </div>
        );
      }

      // Headings
      if (line.startsWith('###')) {
        return <h4 key={i} className="text-sm font-bold text-gray-900 dark:text-white mt-4 mb-2 first:mt-0">{line.replace('###', '').trim()}</h4>;
      }
      if (line.startsWith('##')) {
        return <h3 key={i} className="text-base font-bold text-gray-950 dark:text-white mt-4 mb-2 first:mt-0">{line.replace('##', '').trim()}</h3>;
      }

      // Lists
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const clean = line.substring(2);
        const boldMatch = clean.match(/\*\*(.*?)\*\*/);
        if (boldMatch) {
          const parts = clean.split('**');
          return (
            <li key={i} className="ml-4 list-disc text-xs text-gray-600 dark:text-gray-300 leading-relaxed py-0.5">
              <span>{parts[0]}</span>
              <strong className="text-gray-900 dark:text-white font-semibold">{parts[1]}</strong>
              <span>{parts.slice(2).join('')}</span>
            </li>
          );
        }
        return <li key={i} className="ml-4 list-disc text-xs text-gray-600 dark:text-gray-300 leading-relaxed py-0.5">{clean}</li>;
      }

      // Bold highlighting inside standard paragraphs
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <p key={i} className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed py-1">
            {parts.map((p, idx) => idx % 2 === 1 ? <strong key={idx} className="text-gray-900 dark:text-white font-semibold">{p}</strong> : p)}
          </p>
        );
      }

      return <p key={i} className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed py-1 min-h-[1.5rem]">{line}</p>;
    });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950 select-none transition-colors duration-300">
      
      {/* Header */}
      <div className="p-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <Bot className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-none">Nova Copilot</h3>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse"></span>
              n8n API Active
            </span>
          </div>
        </div>
        
        <button 
          onClick={onClearHistory}
          title="Clear Chat History"
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Message Feed Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-[280px] mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center animate-bounce">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-gray-800 dark:text-white">Begin your Automation Stream</h4>
            <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
              Ask Nova to draft email responses, check calendar agenda slots, generate workflow structures, or mock an n8n webhook connection.
            </p>
            <div className="flex flex-col w-full space-y-2 pt-2">
              <button 
                onClick={() => setInput("Summarize my inbox for today.")}
                className="w-full text-left p-2.5 text-xs bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl text-gray-600 dark:text-gray-300 hover:border-indigo-500 hover:text-indigo-600 transition"
              >
                📬 "Summarize my inbox for today."
              </button>
              <button 
                onClick={() => setInput("Add high-priority task: Audit n8n credentials.")}
                className="w-full text-left p-2.5 text-xs bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl text-gray-600 dark:text-gray-300 hover:border-indigo-500 hover:text-indigo-600 transition"
              >
                📋 "Add task: Audit n8n credentials."
              </button>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isBot = msg.role === 'assistant';
            return (
              <div 
                key={msg.id} 
                className={`flex space-x-3 max-w-[90%] ${isBot ? '' : 'ml-auto flex-row-reverse space-x-reverse'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                  isBot 
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30' 
                    : 'bg-gray-900 text-white dark:bg-white dark:text-black border-transparent'
                }`}>
                  {isBot ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                </div>

                {/* Message Balloon */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className={`p-3.5 rounded-2xl border ${
                    isBot 
                      ? 'bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 border-gray-100 dark:border-gray-800/80' 
                      : 'bg-indigo-600 text-white border-transparent'
                  }`}>
                    
                    {/* Attachment rendering */}
                    {msg.attachment && (
                      <div className={`p-2 rounded-xl mb-2.5 flex items-center space-x-2.5 border text-xs leading-none ${
                        isBot 
                          ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800' 
                          : 'bg-indigo-700/80 border-indigo-500 text-white'
                      }`}>
                        {msg.attachment.type.startsWith('image/') ? (
                          <div className="w-12 h-12 rounded bg-cover bg-center shrink-0" style={{ backgroundImage: `url(${msg.attachment.url})` }}></div>
                        ) : (
                          <div className="w-8 h-8 rounded bg-white/15 flex items-center justify-center"><Paperclip className="w-4 h-4" /></div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold truncate">{msg.attachment.name}</p>
                          <p className="text-[10px] opacity-75 mt-1">{msg.attachment.size}</p>
                        </div>
                      </div>
                    )}

                    {isBot ? (
                      <div className="markdown-body space-y-1">
                        {renderMarkdown(msg.content)}
                      </div>
                    ) : (
                      <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className={`flex items-center space-x-2 text-[10px] text-gray-400 dark:text-gray-500 ${!isBot && 'justify-end'}`}>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isBot && (
                      <>
                        <span>•</span>
                        <button 
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="hover:text-gray-700 dark:hover:text-gray-200 font-semibold flex items-center space-x-0.5"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" />
                              <span className="text-emerald-500">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        <span>•</span>
                        <button 
                          onClick={() => handleRegenerate(index)}
                          className="hover:text-gray-700 dark:hover:text-gray-200 font-semibold flex items-center space-x-0.5"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Regen</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

              </div>
            );
          })
        )}

        {/* Streaming/Typing indicator */}
        {loading && (
          <div className="flex space-x-3 max-w-[80%]">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 flex items-center justify-center shrink-0">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 rounded-2xl flex items-center space-x-1.5 shadow-xs">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shrink-0">
        
        {/* Render voice recording status banner */}
        {voiceActive && (
          <div className="mb-3 p-2.5 bg-rose-50 dark:bg-rose-950/25 border border-rose-100 dark:border-rose-900/40 rounded-xl flex items-center justify-between animate-pulse">
            <div className="flex items-center space-x-2 text-[11px] text-rose-600 dark:text-rose-400 font-bold">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              <span>Recording Voice... Speak now</span>
            </div>
            <button 
              type="button" 
              onClick={() => stopVoiceInput(true)} 
              className="text-[10px] text-rose-600 dark:text-rose-400 font-extrabold uppercase tracking-wider hover:underline transition"
            >
              Stop & Send
            </button>
          </div>
        )}

        {/* Render attachment bubble */}
        {attachment && (
          <div className="mb-3.5 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs">
              <Paperclip className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-semibold text-gray-700 dark:text-gray-300 truncate max-w-[150px]">{attachment.name}</span>
              <span className="text-[10px] text-gray-400">{attachment.size}</span>
            </div>
            <button 
              onClick={() => setAttachment(null)}
              className="text-xs text-rose-500 hover:font-bold transition"
            >
              Cancel
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center space-x-2">
          
          {/* File Upload Hidden */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*,.pdf,.doc,.docx,.txt"
          />
          
          <button 
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-11 h-11 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center transition"
          >
            {isUploading ? (
              <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <Paperclip className="w-4.5 h-4.5" />
            )}
          </button>

          <div className="relative flex-1">
            <input 
              type="text"
              placeholder={voiceActive ? "Listening... speak now." : "Message Nova..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={voiceActive}
              className="w-full bg-gray-50 dark:bg-gray-800/50 text-xs pl-4 pr-10 py-3.5 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
            />
            
            <button 
              type="button"
              onClick={toggleVoiceInput}
              className={`absolute right-2.5 top-2 w-7.5 h-7.5 rounded-lg flex items-center justify-center transition ${
                voiceActive 
                  ? 'bg-rose-500 text-white animate-pulse hover:bg-rose-600' 
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>

          <button 
            type="submit"
            disabled={loading || (!input.trim() && !attachment)}
            className="w-11 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition disabled:opacity-50"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
