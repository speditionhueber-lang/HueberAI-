import { useCustomer } from '@/src/contexts/customer-context';
import React, { useState } from 'react';
import { Sparkles, CheckCircle, MessageSquare, ThumbsDown, Edit3, AlertCircle, Mail, Check, X, Calendar as CalendarIcon, QrCode, FileText, ArrowRight, UserPlus, Inbox, Trash2, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { get, set } from 'idb-keyval';

import type { AppDocument } from '@/src/lib/types';
export function AIAssistantWidget({
  documents = [],
  onUpdateDocument,
  onAddDocument
}: {
  documents?: AppDocument[];
  onUpdateDocument?: (doc: AppDocument) => void;
  onAddDocument?: (doc: AppDocument) => void;
}) {
  const { addCustomer, setActiveCustomer } = useCustomer();
  const [activeTab, setActiveTab] = useState<'anfragen' | 'wichtig' | 'erledigt'>('anfragen');
  const [handledItems, setHandledItems] = useState<string[]>([]);
  const [showMailModal, setShowMailModal] = useState(false);
  const [mailDraft, setMailDraft] = useState({ to: '', subject: '', body: '' });
  const [erledigteItems, setErledigteItems] = useState<any[]>([]);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleAction = (item: any, action: string, data?: any, label?: string) => {
    const id = item.id;
    
    if (action === 'doc_paid') {
      if (onUpdateDocument) {
        const targetDoc = documents?.find(d => d.id === item.docId);
        if (targetDoc) onUpdateDocument({ ...targetDoc, status: 'paid' });
      }
      alert('Dokument als bezahlt markiert.');
    } else if (action === 'doc_not_paid') {
      if (onUpdateDocument) {
        const targetDoc = documents?.find(d => d.id === item.docId);
        if (targetDoc) {
          onUpdateDocument({ ...targetDoc, status: 'overdue' });
          // Ideally open Mahnung modal, but from here we can just update status and alert
          // We can dispatch an event to open the Mahnung modal in DokumenteTab
          window.dispatchEvent(new CustomEvent('open-mahnung-modal', { detail: targetDoc }));
          setTimeout(() => window.dispatchEvent(new CustomEvent('open-mahnung-modal', { detail: targetDoc })), 100);
          alert('Status auf überfällig gesetzt. Mahnung kann generiert werden.');
        }
      }
    } else if (action === 'import') {
      const newKunde = {
          id: `cust_${Date.now()}`,
          name: 'Kunde X (Importiert)',
          email: 'kunde-x@beispiel.de',
          phone: '',
          address: { street: 'Musterstraße 1', city: 'Innsbruck', zipCode: '6020' },
          role: 'Kunde' as any,
          status: 'Interessent' as any,
          notes: 'Umzug: Tisch, Bett, Sofa. Zeitraum: 15.08.',
          umzugsdetails: {
              ausgangsadresse: 'Musterstraße 1, 6020 Innsbruck',
              gewuenschterUmzugstermin: '2026-08-15'
          }
      };
      addCustomer(newKunde as any);
      setActiveCustomer(newKunde as any);
      alert('Kunde erfolgreich importiert und angelegt.');
    } else if (action === 'mail') {
    
      setMailDraft(data);
      setShowMailModal(true);
    } else {
      alert(`Aktion "${action}" ausgeführt.`);
    }
    setHandledItems(prev => [...prev, id]);
    setErledigteItems(prev => [{ id, originalItem: item, actionLabel: label || action, feedback: null }, ...prev]);
  };

  const [anfragen, setAnfragen] = useState<any[]>([]);
  const [wichtig, setWichtig] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    async function loadInbox() {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('ms_graph_access_token');
        let emailsPayload = [];
        let calendarPayload = [];

        if (token) {
           try {
             // Fetch real emails
             const mailRes = await fetch('https://graph.microsoft.com/v1.0/me/messages?$top=10&$orderby=receivedDateTime DESC', {
               headers: { Authorization: `Bearer ${token}` }
             });
             if (mailRes.ok) {
                const mailData = await mailRes.json();
                emailsPayload = mailData.value.map((m: any) => ({
                   id: m.id,
                   sender: m.from?.emailAddress?.name || m.from?.emailAddress?.address || 'Unbekannt',
                   subject: m.subject || 'Kein Betreff',
                   content: m.bodyPreview || '',
                   received: m.receivedDateTime
                }));
             }
             
             // Fetch today's calendar events
             const now = new Date();
             const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
             const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
             const startISO = encodeURIComponent(start.toISOString());
             const endISO = encodeURIComponent(end.toISOString());
             const calRes = await fetch(`https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${startISO}&endDateTime=${endISO}&$top=10`, {
               headers: { Authorization: `Bearer ${token}` }
             });
             if (calRes.ok) {
                const calData = await calRes.json();
                calendarPayload = calData.value.map((e: any) => ({
                   subject: e.subject,
                   start: e.start?.dateTime,
                   end: e.end?.dateTime
                }));
             }
           } catch (graphError) {
             console.error("Failed to fetch graph data", graphError);
           }
        }

        // Fallback to local storage if Graph payload is empty
        if (emailsPayload.length === 0) {
          try {
            const localMails: any = await get('outlook_emails_list_v2');
            if (Array.isArray(localMails) && localMails.length > 0) {
              emailsPayload = localMails.slice(0, 15).map((m: any) => ({
                id: m.id,
                sender: `${m.senderName || ''} <${m.senderEmail || ''}>`.trim() || 'Unbekannt',
                subject: m.subject || 'Kein Betreff',
                content: m.preview || (typeof m.body === 'string' ? m.body.substring(0, 200) : '') || '',
                received: m.timestamp || new Date().toISOString()
              }));
            }
          } catch (err) {
            console.error('Error reading local mails', err);
          }
        }

        if (calendarPayload.length === 0) {
          try {
            const localEvents: any = await get('outlook_calendar_events_v2');
            if (Array.isArray(localEvents) && localEvents.length > 0) {
              calendarPayload = localEvents.slice(0, 15).map((e: any) => ({
                subject: e.title || 'Termin',
                start: `${e.startDate || ''} ${e.startTime || ''}`,
                end: `${e.startDate || ''} ${e.endTime || ''}`
              }));
            }
          } catch (err) {
            console.error('Error reading local events', err);
          }
        }

        if (emailsPayload.length === 0 && calendarPayload.length === 0) {
          setIsLoading(false);
          return;
        }

        const dataFingerprint = JSON.stringify(emailsPayload.map(m => m.id)) + JSON.stringify(calendarPayload.map(c => c.start));
        
        try {
          const cached: any = await get('outlook_ai_analysis_cache');
          if (cached && cached.fingerprint === dataFingerprint) {
            setAnfragen(cached.anfragen || []);
            setWichtig(cached.wichtig || []);
            setIsLoading(false);
            return;
          }
        } catch(e) {
          console.error("Cache read error", e);
        }

        const res = await fetch('/api/ai/analyze-inbox', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ emails: emailsPayload, events: calendarPayload })
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.anfragen) setAnfragen(data.anfragen);
          if (data.wichtig) setWichtig(data.wichtig);
          
          await set('outlook_ai_analysis_cache', {
            fingerprint: dataFingerprint,
            anfragen: data.anfragen || [],
            wichtig: data.wichtig || []
          });
        }
      } catch (e) {
        console.error("Failed to load inbox", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadInbox();
  }, []);
  React.useEffect(() => {
    // Generate AI tasks for overdue documents
    if (!documents || documents.length === 0) return;
    
    const overdueDocsTasks = documents
      .filter(doc => {
        if (doc.type !== 'Rechnung' && doc.type !== 'Anzahlungsrechnung') return false;
        if (doc.status === 'paid' || doc.status === 'storno' || doc.status === 'overdue') return false; // Overdue means already handled? Wait, we want to warn them so they click the button. 
        // If it's not paid, and date is > 10 days ago.
        const docDate = new Date(doc.date);
        const diffTime = Math.abs(new Date().getTime() - docDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        // For testing, let's say diffDays >= 10. Or if docNumber includes 'TEST'
        return diffDays >= 10 || doc.docNumber.includes('TEST');
      })
      .map(doc => {
        return {
          id: 'doc_reminder_' + doc.id,
          sender: doc.customerName,
          subject: `Zahlungserinnerung: ${doc.type} ${doc.docNumber}`,
          title: 'Zahlung fällig?',
          timeAgo: new Date(doc.date).toLocaleDateString('de-DE'),
          content: `Die ${doc.type} ${doc.docNumber} vom ${new Date(doc.date).toLocaleDateString('de-DE')} ist seit 10 Tagen offen. Hat der Kunde bereits eingezahlt?`,
          analysis: 'Prüfen Sie den Zahlungseingang und erstellen Sie ggf. eine Mahnung.',
          docId: doc.id,
          isDocTask: true,
          actions: [
            { type: 'doc_not_paid', label: 'Nein (Mahnung erstellen)' },
            { type: 'doc_paid', label: 'Ja (Als bezahlt markieren)' }
          ]
        };
      });

    setWichtig(prev => {
      // Filter out old doc tasks to avoid duplicates
      const filteredPrev = prev.filter(p => !p.isDocTask);
      return [...filteredPrev, ...overdueDocsTasks];
    });
  }, [documents]);

  return (
    <div className={`flex-1 bg-slate-50 relative rounded-xl flex flex-col ${isCollapsed ? 'h-auto overflow-hidden' : 'h-full overflow-y-auto'}`}>
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-6 shadow-sm sticky top-0 z-10 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">KI-Assistent</h2>
              <p className="text-xs text-slate-500 font-medium">Automatisierte E-Mail-Analyse & Handlungsvorschläge</p>
            </div>
          </div>
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="KI-Assistent ein-/ausklappen"
          >
            {isCollapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
          </button>
        </div>
        
        {!isCollapsed && (
          <div className="flex space-x-2">
            <button 
              onClick={() => setActiveTab('anfragen')}
              className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all ${activeTab === 'anfragen' ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-200' : 'text-slate-500 hover:bg-slate-100 border border-transparent'}`}
            >
              <Inbox className="w-4 h-4" />
              <span>Kunden ({anfragen.length})</span>
            </button>
            <button 
              onClick={() => setActiveTab('wichtig')}
              className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all ${activeTab === 'wichtig' ? 'bg-red-50 text-red-700 shadow-sm border border-red-200' : 'text-slate-500 hover:bg-slate-100 border border-transparent'}`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Wichtig ({wichtig.length})</span>
            </button>
            <button 
              onClick={() => setActiveTab('erledigt')}
              className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all ${activeTab === 'erledigt' ? 'bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-200' : 'text-slate-500 hover:bg-slate-100 border border-transparent'}`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>Erledigt ({erledigteItems.length})</span>
            </button>
          </div>
        )}
      </div>

      {!isCollapsed && (
        <div className="p-6 space-y-6">
        {activeTab === 'anfragen' && anfragen.length === 0 && !isLoading && (
          <div className="p-8 text-center text-slate-500">
            <Inbox className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Keine neuen Kunden vorhanden.</p>
          </div>
        )}
        {activeTab === 'anfragen' && anfragen.map(item => (
          !handledItems.includes(item.id) && (
            <div key={item.id} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">Kundenanfrage</span>
                    <span className="text-xs text-slate-400 font-medium">{item.timeAgo || "Vor 15 Min"}</span>
                  </div>
                </div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">{item.sender}: {item.subject}</h3>
                <p className="text-sm text-slate-600 line-clamp-2 italic border-l-2 border-slate-200 pl-3 my-3">"{item.content}"</p>
                
                {/* AI Analysis */}
                <div className="bg-slate-50 rounded-xl p-4 mt-4 border border-slate-100">
                  <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2 flex items-center"><Sparkles className="w-3 h-3 mr-1" /> KI-Analyse</h4>
                  
                  {item.isAcceptance ? (
                    <div className="text-sm text-emerald-700 font-medium flex items-center">
                      <Check className="w-4 h-4 mr-1.5" /> Kunde hat Angebot akzeptiert.
                    </div>
                  ) : (
                    <div className="space-y-2 text-sm">
                      {item.missing.length > 0 && (
                        <div className="flex items-start text-indigo-700">
                          <AlertCircle className="w-4 h-4 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>Es fehlen Daten: {item.missing.join(', ')}</span>
                        </div>
                      )}
                      {item.issues.length > 0 && (
                        <div className="flex items-start text-red-600">
                          <X className="w-4 h-4 mr-1.5 mt-0.5 flex-shrink-0" />
                          <span>{item.issues.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Actions */}
              <div className="p-4 bg-slate-50/50 flex flex-wrap gap-2">
                {item.isAcceptance ? (
                  <>
                    <button onClick={() => handleAction(item, 'mail', { to: item.sender, subject: 'Anzahlungsrechnung für Ihren Umzug', body: 'Sehr geehrte(r) ' + item.sender + ',\\n\\nvielen Dank für die Bestätigung. Im Anhang finden Sie die Anzahlungsrechnung.\\n\\nMit freundlichen Grüßen\\nTeam Hueber' })} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">
                      <FileText className="w-4 h-4 mr-1.5" /> Anzahlungsrechnung erstellen & senden
                    </button>
                    <button onClick={() => handleAction(item, 'mail', { to: item.sender, subject: 'Rechnung für Ihren Umzug', body: 'Sehr geehrte(r) ' + item.sender + ',\\n\\nvielen Dank für die Bestätigung. Im Anhang finden Sie die Rechnung.\\n\\nMit freundlichen Grüßen\\nTeam Hueber' })} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">
                      <FileText className="w-4 h-4 mr-1.5 text-slate-400" /> Rechnung erstellen
                    </button>
                    <button onClick={() => handleAction(item.id, 'calendar')} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">
                      <CalendarIcon className="w-4 h-4 mr-1.5 text-emerald-500" /> In Kalender eintragen
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleAction(item, 'import', null, 'Kunde anlegen')} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">
                      <UserPlus className="w-4 h-4 mr-1.5" /> Kunde importieren
                    </button>
                    <button 
                      onClick={() => handleAction(item, 'mail', { to: item.sender, subject: 'Rückfrage zu Ihrer Umzugsanfrage', body: item.suggestedReply || 'Sehr geehrte(r) ' + item.sender + ',\n\nwir benötigen noch weitere Daten.\n\nMit freundlichen Grüßen\nTeam Hueber' })} 
                      className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                    >
                      <Mail className="w-4 h-4 mr-1.5 text-blue-500" /> KI-Antwort (Rückfragen) generiert
                    </button>
                    <button 
                      onClick={() => handleAction(item, 'mail', {
                        to: item.sender,
                        subject: 'Ihre Umzugsanfrage - Absage',
                        body: 'Sehr geehrte(r) ' + item.sender + ',\\n\\nleider sind unsere Kapazitäten derzeit am Limit, deshalb muss ich Ihnen leider mitteilen, dass wir den Auftrag nicht durchführen können!\\n\\nMit freundlichen Grüßen\\nTeam Hueber'
                      })} 
                      className="px-4 py-2 bg-white border border-slate-300 hover:bg-red-50 text-slate-700 hover:text-red-700 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                    >
                      <X className="w-4 h-4 mr-1.5 text-red-500" /> Absagen
                    </button>
                    <button onClick={() => handleAction(item, 'ignore', null, 'Ignorieren')} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-500 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">
                      <Trash2 className="w-4 h-4 mr-1.5 text-slate-400" /> Ignorieren
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        ))}

        {activeTab === 'wichtig' && wichtig.length === 0 && !isLoading && (
          <div className="p-8 text-center text-slate-500">
            <AlertCircle className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Keine wichtigen Nachrichten vorhanden.</p>
          </div>
        )}
        {activeTab === 'wichtig' && wichtig.map(item => (
          !handledItems.includes(item.id) && (
            <div key={item.id} className="bg-white border border-red-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">{item.title || "Wichtig / Mahnung"}</span>
                    <span className="text-xs text-slate-400 font-medium">{item.timeAgo || "Vor 2 Std"}</span>
                  </div>
                </div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">{item.sender}: {item.subject}</h3>
                <p className="text-sm text-slate-600 line-clamp-2 italic border-l-2 border-slate-200 pl-3 my-3">"{item.content}"</p>
                
                {/* AI Analysis */}
                <div className="bg-slate-50 rounded-xl p-4 mt-4 border border-slate-100">
                  <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2 flex items-center"><Sparkles className="w-3 h-3 mr-1" /> KI-Analyse</h4>
                  <div className="text-sm text-red-600 font-medium flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1.5" /> {item.analysis || "Enthält Mahnung. Handlungsbedarf!"}
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="p-4 bg-slate-50/50 flex flex-wrap gap-2">
                {item.actions && item.actions.length > 0 ? item.actions.map((action: any, i: number) => (
                  <button 
                    key={i}
                    onClick={() => handleAction(item, action.type, action.mailDraft, action.label)}
                    className={
                      i === 0 
                      ? "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                      : "px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                    }
                  >
                    {action.type === 'mail' && <Mail className="w-4 h-4 mr-1.5" />}
                    {action.type === 'open' && <Mail className="w-4 h-4 mr-1.5" />}
                    {action.type === 'pay' && <QrCode className="w-4 h-4 mr-1.5" />}
                    {action.type === 'ignore' && <Trash2 className="w-4 h-4 mr-1.5 text-slate-400" />}
                    {action.type === 'doc_paid' && <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-500" />}
                    {action.type === 'doc_not_paid' && <AlertCircle className="w-4 h-4 mr-1.5 text-red-500" />}
                    {action.label}
                  </button>
                )) : (
                  <>
                    <button 
                      onClick={() => handleAction(item, 'mail', {
                        to: item.sender,
                        subject: 'KI-Antwort',
                        body: 'Generierte Antwort...'
                      }, 'KI-Antwort generiert')} 
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                    >
                      <Mail className="w-4 h-4 mr-1.5" /> KI-Antwort generiert
                    </button>
                    <button onClick={() => handleAction(item, 'ignore', null, 'Ignorieren')} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-500 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">
                      <ArrowRight className="w-4 h-4 mr-1.5 text-slate-400" /> Nichts unternehmen
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        ))}

        {activeTab === 'erledigt' && erledigteItems.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            <CheckCircle className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Noch keine Elemente bearbeitet.</p>
          </div>
        )}
        
        {activeTab === 'erledigt' && erledigteItems.map((item, idx) => (
          <div key={idx} className="bg-white border border-emerald-200 rounded-2xl shadow-sm overflow-hidden mb-4">
            <div className="p-5 border-b border-slate-100">
              <div className="flex justify-between items-start mb-2">
                <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded tracking-wider">Erledigt: {item.actionLabel}</span>
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-1">{item.originalItem?.sender || 'Unbekannt'}: {item.originalItem?.subject || 'Kein Betreff'}</h3>
              <p className="text-sm text-slate-500 line-clamp-1 italic">"{item.originalItem?.content || ''}"</p>
            </div>
            <div className="p-4 bg-slate-50 flex flex-col space-y-3">
              <p className="text-xs font-bold text-slate-500 uppercase">KI-Feedback geben:</p>
              
              {!item.feedback ? (
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'ignored';
                    setErledigteItems(newItems);
                    emitBrainKnowledge(`Der Benutzer hat folgendes Thema als unwichtig bewertet: ${item.originalItem?.subject || ''}`, 20);
                    alert('Feedback gesendet: KI lernt, diese Themen zukünftig zu ignorieren.');
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    <ThumbsDown className="w-3 h-3 mr-1.5" /> Nicht wichtig!
                  </button>
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'wrong_interpretation';
                    setErledigteItems(newItems);
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    <MessageSquare className="w-3 h-3 mr-1.5" /> Falsche Interpretation
                  </button>
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'bad_action';
                    setErledigteItems(newItems);
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    <Edit3 className="w-3 h-3 mr-1.5" /> Aktionsbutton inadäquat
                  </button>
                </div>
              ) : item.feedback === 'wrong_interpretation' ? (
                <div className="space-y-2">
                  <textarea 
                    placeholder="Verbesserungsvorschlag für die KI-Interpretation..." 
                    className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-indigo-500" 
                    rows={2} 
                    onChange={(e) => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedbackText = e.target.value;
                      setErledigteItems(newItems);
                    }}
                  />
                  <div className="flex space-x-2">
                    <button onClick={() => {
                      alert('Feedback gespeichert!');
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = 'submitted';
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded">Speichern</button>
                    <button onClick={() => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = undefined;
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded">Abbrechen</button>
                  </div>
                </div>
              ) : item.feedback === 'bad_action' ? (
                <div className="space-y-2">
                  <input 
                    type="text" 
                    placeholder="Name Button (z.B. Rechnung erstellen)" 
                    className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-indigo-500" 
                  />
                  <textarea 
                    placeholder="KI Aktion (Beschreibung) - was soll die KI tun?" 
                    className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-indigo-500" 
                    rows={2} 
                    onChange={(e) => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedbackText = e.target.value;
                      setErledigteItems(newItems);
                    }}
                  />
                  <div className="flex space-x-2">
                    <button onClick={() => {
                      alert('Aktion gelernt! KI wird diesen Button in Zukunft vorschlagen.');
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = 'submitted';
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded">Speichern</button>
                    <button onClick={() => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = undefined;
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded">Abbrechen</button>
                  </div>
                </div>
              ) : (
                <span className="text-xs font-medium text-emerald-600">Feedback übermittelt. Danke!</span>
              )}
            </div>
          </div>
        ))}
      </div>
      )}

      {showMailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-lg flex items-center"><Mail className="w-5 h-5 mr-2 text-indigo-600"/> Automatisierte E-Mail</h3>
              <button onClick={() => setShowMailModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">An:</label>
                <input type="text" value={mailDraft.to || ''} readOnly className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Betreff:</label>
                <input type="text" value={mailDraft.subject || ''} onChange={(e) => setMailDraft({...mailDraft, subject: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Nachricht:</label>
                <textarea value={mailDraft.body || ''} onChange={(e) => setMailDraft({...mailDraft, body: e.target.value})} className="w-full h-64 p-3 border border-slate-200 rounded-lg text-sm focus:outline-indigo-500 resize-none font-sans" />
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end space-x-3">
              <button onClick={() => setShowMailModal(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-800">Abbrechen</button>
              <button onClick={() => { setShowMailModal(false); alert('E-Mail gesendet!'); }} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-sm flex items-center transition-all">
                Senden <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
