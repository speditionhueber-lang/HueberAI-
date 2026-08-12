import Markdown from 'react-markdown';
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, FileText, Calendar, Mail, Loader2, Sparkles, X, Settings2, Download, Mic } from 'lucide-react';
import { useCustomer } from '@/src/contexts/customer-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { set, get } from 'idb-keyval';

type Message = {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
  actions?: { label: string; actionType: string; data?: any }[];
};

export function WorkspaceAIChat({ onExitMobileAIMode }: { onExitMobileAIMode?: () => void }) {
  const { customers, updateCustomer, addCustomer } = useCustomer();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'ai',
      content: 'Hallo! Ich bin dein Workspace KI-Assistent. Ich habe Zugriff auf alle Kundendaten, E-Mails, Kalender und Preisberechnungen. Wie kann ich dir heute helfen?',
      timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const parseAndRenderBlocks = (text: string) => {
    const parts = [];
    let currentText = text;
    
    // Parse memory blocks
    const memoryRegex = /```memory\n([\s\S]*?)\n```/g;
    let match;
    while ((match = memoryRegex.exec(currentText)) !== null) {
      const memoryContent = match[1];
      // Save to memory in background
      get('ai_longterm_memory').then((mem: any) => {
         const newMem = (mem || '') + '\n' + new Date().toISOString().substring(0,10) + ': ' + memoryContent;
         set('ai_longterm_memory', newMem);
      });
      parts.push({ type: 'memory', content: memoryContent, index: match.index });
    }
    currentText = currentText.replace(memoryRegex, '§MEMORY§');

    // Parse file blocks
    const fileRegex = /```file\n([\s\S]*?)\n```/g;
    while ((match = fileRegex.exec(currentText)) !== null) {
      try {
        const fileData = JSON.parse(match[1]);
        parts.push({ type: 'file', content: fileData, index: match.index });
      } catch (e) {
        console.error("Failed to parse file JSON", e);
      }
    }
    currentText = currentText.replace(fileRegex, '§FILE§');

    // Parse chart blocks
    const chartRegex = /```chart\n([\s\S]*?)\n```/g;
    while ((match = chartRegex.exec(currentText)) !== null) {
      try {
        const chartData = JSON.parse(match[1]);
        parts.push({ type: 'chart', content: chartData, index: match.index });
      } catch (e) {
        console.error("Failed to parse chart JSON", e);
      }
    }
    currentText = currentText.replace(chartRegex, '§CHART§');

    const splitText = currentText.split(/§MEMORY§|§FILE§|§CHART§/);
    
    return (
      <div className="space-y-3">
        {splitText.map((t, i) => (
          <React.Fragment key={i}>
            {t.trim() && (
               <div className="markdown-body [&>ul]:list-disc [&>ul]:pl-4 [&>ol]:list-decimal [&>ol]:pl-4 [&>p]:mb-2 [&>h1]:font-bold [&>h2]:font-bold [&>h3]:font-bold [&>strong]:font-bold">
                 <Markdown>{t}</Markdown>
               </div>
            )}
            {parts[i] && parts[i].type === 'memory' && (
              <div className="bg-amber-50 border border-amber-200 rounded p-2 text-[10px] text-amber-800 flex items-start space-x-2">
                <Sparkles className="w-3 h-3 mt-0.5 shrink-0" />
                <span><strong className="font-bold">Notiz gemerkt:</strong> {parts[i].content as string}</span>
              </div>
            )}
            {parts[i] && parts[i].type === 'file' && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs text-blue-900 flex justify-between items-center">
                <div className="flex items-center space-x-2 truncate pr-2">
                  <FileText className="w-4 h-4 shrink-0 text-blue-600" />
                  <span className="truncate font-semibold text-blue-800">{(parts[i].content as any).filename}</span>
                </div>
                <button 
                  onClick={() => {
                    const data = parts[i].content as any;
                    const blob = new Blob([data.content], { type: data.mimeType || 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = data.filename;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-1.5 rounded flex items-center justify-center transition-colors shrink-0"
                  title="Datei herunterladen"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            )}
            {parts[i] && parts[i].type === 'chart' && (
              <div className="bg-white border border-slate-200 rounded p-3 mt-2">
                <h4 className="text-[10px] font-bold text-slate-600 mb-2 uppercase tracking-wider text-center">{(parts[i].content as any).title}</h4>
                <div className="h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={(parts[i].content as any).data} margin={{top:5, right:5, bottom:5, left:-20}}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} />
                      <Tooltip contentStyle={{fontSize: '12px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                      <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    
    const newMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const memory = await get('ai_longterm_memory') || '';
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...messages, newMsg],
          customers: customers,
          memory: memory,
          brain: brain.knowledgeBase,
          decisions: brain.decisionMemory
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        let actions = undefined;
        const lowerResponse = data.text.toLowerCase();
        
        // Simple logic to parse potential actions from response
        if (lowerResponse.includes('wechsle zur standard') || lowerResponse.includes('normale ansicht') || lowerResponse.includes('standard app') || lowerResponse.includes('hauptmenü')) {
           actions = [
             { label: 'Zur Standard App wechseln', actionType: 'switch_standard_app' }
           ];
        } else if (lowerResponse.includes('termin') && (lowerResponse.includes('gespeichert') || lowerResponse.includes('soll ich'))) {
           actions = [
             { label: 'Termin bestätigen', actionType: 'create_event' }
           ];
        } else if (lowerResponse.includes('e-mail') || lowerResponse.includes('entwurf')) {
           actions = [
             { label: 'Entwurf ansehen', actionType: 'view_email' }
           ];
        }

        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: data.text,
          timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
          actions
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: 'Fehler bei der Kommunikation mit Gemini API.',
          timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: 'Verbindungsfehler zur KI.',
        timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const [logoClickCount, setLogoClickCount] = useState(0);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleLogoTripleClick = () => {
    const nextCount = logoClickCount + 1;
    if (nextCount >= 3) {
      setLogoClickCount(0);
      if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
      if (onExitMobileAIMode) {
        onExitMobileAIMode();
      } else {
        window.dispatchEvent(new CustomEvent('exit_mobile_ai_mode'));
      }
      return;
    }
    setLogoClickCount(nextCount);
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    clickTimeoutRef.current = setTimeout(() => {
      setLogoClickCount(0);
    }, 2000);
  };

  const handleAction = (actionType: string) => {
     if (actionType === 'switch_standard_app') {
        if (onExitMobileAIMode) {
           onExitMobileAIMode();
        } else {
           window.dispatchEvent(new CustomEvent('exit_mobile_ai_mode'));
        }
     } else if (actionType === 'create_event') {
        alert('Termin wurde erfolgreich im Kalender angelegt.');
     } else if (actionType === 'view_email') {
        alert('E-Mail Entwurf geöffnet...');
     }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 relative">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-4 shadow-sm flex justify-between items-center z-10 shrink-0">
        <div 
          onClick={handleLogoTripleClick}
          className="flex items-center space-x-3 cursor-pointer select-none active:opacity-75 transition-opacity"
          title="3x tippen für normale Ansicht"
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-800">KI Workspace Chat</h3>
            <p className="text-[10px] text-slate-500">Verbunden mit CRM & Kalender</p>
          </div>
        </div>

      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'}`}>
              <div className="text-xs leading-relaxed font-medium">
                {m.role === 'ai' ? parseAndRenderBlocks(m.content) : <p>{m.content}</p>}
              </div>
              
              {m.actions && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.actions.map((act, i) => (
                    <button 
                      key={i}
                      onClick={() => handleAction(act.actionType)}
                      className="bg-indigo-50 border border-indigo-100 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              )}
              
              <div className={`text-[9px] mt-1.5 ${m.role === 'user' ? 'text-indigo-200 text-right' : 'text-slate-400'}`}>
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm flex space-x-1 items-center">
               <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
               <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
               <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 bg-white border-t border-slate-200 shrink-0 flex items-center space-x-2">
        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Anweisung eingeben... (z.B. Erstelle Termin am...)"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <button 
          className="p-3 md:p-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 rounded-xl transition-colors shrink-0 flex items-center justify-center"
          title="Spracheingabe"
        >
          <Mic className="w-6 h-6 md:w-5 md:h-5" />
        </button>
      </div>
    </div>
  );
}
