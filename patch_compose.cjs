const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// We need to add state for compose Action and attachments
const stateRegex = /const \[composeTo, setComposeTo\] = useState\(''\);/;
code = code.replace(
  stateRegex,
  `const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeAction, setComposeAction] = useState<'new' | 'reply' | 'forward'>('new');
  const [composeAttachments, setComposeAttachments] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);`
);

// We need to remove the old subject/body states since they are added above
code = code.replace(/const \[composeSubject, setComposeSubject\] = useState\(''\);\n\s*const \[composeBody, setComposeBody\] = useState\(''\);/, '');


// Replace handleSendEmail
const oldSendRegex = /const handleSendEmail = \(\) => \{[\s\S]*?setComposeBody\(''\);\n  \};/;
const newSendFunc = `
  const signature = \`\\n\\n--\\nMit freundlichen Grüßen\\n\\nTeam Spedition Hueber\\nTel: +43 650 9148281\\nE-Mail: office@spedition-hueber.at\\nWeb: www.spedition-hueber.at\`;

  const handleSendEmail = async (isDraft: boolean = false) => {
    if (!composeTo || !composeSubject) return;
    setIsSending(true);

    try {
      const messageBody = {
        message: {
          subject: composeSubject,
          body: {
            contentType: "Text",
            content: composeBody + signature
          },
          toRecipients: [
            {
              emailAddress: {
                address: composeTo
              }
            }
          ],
          attachments: await Promise.all(composeAttachments.map(async (file) => {
            const buffer = await file.arrayBuffer();
            const base64 = btoa(new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), ''));
            return {
              "@odata.type": "#microsoft.graph.fileAttachment",
              name: file.name,
              contentType: file.type || "application/octet-stream",
              contentBytes: base64
            };
          }))
        },
        saveToSentItems: !isDraft
      };

      const endpoint = isDraft ? 'https://graph.microsoft.com/v1.0/me/messages' : 'https://graph.microsoft.com/v1.0/me/sendMail';

      if (token) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 
            Authorization: \`Bearer \${token}\`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(isDraft ? messageBody.message : messageBody)
        });

        if (res.ok || res.status === 201 || res.status === 202) {
          alert(isDraft ? 'Entwurf gespeichert!' : 'E-Mail erfolgreich gesendet!');
          setShowComposeModal(false);
          setComposeTo('');
          setComposeSubject('');
          setComposeBody('');
          setComposeAttachments([]);
          setComposeAction('new');
        } else {
          const err = await res.json();
          console.error(err);
          alert('Fehler beim Senden/Speichern der E-Mail.');
        }
      } else {
        // Fallback local if no token
        const newMail: EmailMessage = {
          id: 'mail-' + Date.now(),
          folder: isDraft ? 'drafts' : 'sent',
          senderName: 'Spedition Hueber Office',
          senderEmail: 'office@spedition-hueber.at',
          recipientEmail: composeTo,
          subject: composeSubject,
          body: composeBody + signature,
          timestamp: new Date().toISOString(),
          isRead: true,
          category: 'Allgemein'
        };
        setEmails(prev => [newMail, ...prev]);
        setShowComposeModal(false);
        setComposeTo('');
        setComposeSubject('');
        setComposeBody('');
        setComposeAttachments([]);
        setComposeAction('new');
      }
    } catch (e) {
      console.error(e);
      alert('Fehler beim Vorgang');
    } finally {
      setIsSending(false);
    }
  };

  const openCompose = (action: 'new' | 'reply' | 'forward', mail?: EmailMessage) => {
    setComposeAction(action);
    setComposeAttachments([]);
    if (action === 'reply' && mail) {
      setComposeTo(mail.senderEmail);
      setComposeSubject('Re: ' + mail.subject);
      setComposeBody(\`\\n\\nAm \${new Date(mail.timestamp).toLocaleString('de-DE')} schrieb \${mail.senderName}:\\n> \${mail.body.replace(/\\n/g, '\\n> ')}\`);
    } else if (action === 'forward' && mail) {
      setComposeTo('');
      setComposeSubject('Fwd: ' + mail.subject);
      setComposeBody(\`\\n\\n---------- Weitergeleitete Nachricht ----------\\nVon: \${mail.senderName} <\${mail.senderEmail}>\\nDatum: \${new Date(mail.timestamp).toLocaleString('de-DE')}\\nBetreff: \${mail.subject}\\n\\n\${mail.body}\`);
    } else {
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
    }
    setShowComposeModal(true);
  };
`;
code = code.replace(oldSendRegex, newSendFunc);

// Find the compose modal and replace it
const oldComposeModal = /\{\/\* Compose Email Modal \*\/\}[\s\S]*?\{\/\* New Event Modal \*\/\}/;
const newComposeModal = `{/* Compose Email Modal */}
      {showComposeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden max-h-[90vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">
                {composeAction === 'new' ? 'Neue E-Mail' : composeAction === 'reply' ? 'Antworten' : 'Weiterleiten'}
              </h3>
              <button onClick={() => setShowComposeModal(false)} className="text-slate-400 hover:text-slate-600 font-bold p-1">✕</button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">An:</label>
                <input type="email" value={composeTo} onChange={e => setComposeTo(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-blue-500" placeholder="empfaenger@beispiel.de" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Betreff:</label>
                <input type="text" value={composeSubject} onChange={e => setComposeSubject(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-blue-500" placeholder="Betreff eingeben..." />
              </div>
              <div className="flex-1 min-h-[250px]">
                <label className="block text-xs font-bold text-slate-500 mb-1">Nachricht:</label>
                <textarea value={composeBody} onChange={e => setComposeBody(e.target.value)} className="w-full h-64 p-3 border border-slate-200 rounded-lg text-sm focus:outline-blue-500 resize-none" placeholder="Schreiben Sie Ihre Nachricht hier..." />
                
                {/* Attachments Section */}
                <div className="mt-3">
                  <input type="file" id="email-attachments" multiple className="hidden" onChange={(e) => {
                    if (e.target.files) {
                      setComposeAttachments(prev => [...prev, ...Array.from(e.target.files as FileList)]);
                    }
                  }} />
                  <label htmlFor="email-attachments" className="inline-flex items-center space-x-2 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer p-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                    <span>+ Anhang hinzufügen</span>
                  </label>
                  {composeAttachments.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {composeAttachments.map((file, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600">
                          <span className="truncate max-w-[80%]">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                          <button onClick={() => setComposeAttachments(prev => prev.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700">✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
              <button onClick={() => handleSendEmail(true)} disabled={isSending} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                Als Entwurf speichern
              </button>
              <div className="flex space-x-3">
                <button onClick={() => setShowComposeModal(false)} disabled={isSending} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg">Abbrechen</button>
                <button onClick={() => handleSendEmail(false)} disabled={!composeTo || !composeSubject || isSending} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold rounded-lg flex items-center space-x-2">
                  <Send className="w-4 h-4" />
                  <span>{isSending ? 'Sende...' : 'Senden'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Event Modal */}`;
code = code.replace(oldComposeModal, newComposeModal);

// Replace setShowComposeModal(true) for "Neue E-Mail" button
code = code.replace(
  /<button\s*onClick=\{\(\) => setShowComposeModal\(true\)\}\s*className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">/g,
  `<button onClick={() => openCompose('new')} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">`
);

// We need to add Reply and Forward buttons to the email view
const emailViewActions = `<div className="mt-8 flex space-x-3 border-t border-slate-100 pt-4">
                            <button onClick={() => openCompose('reply', selectedEmail)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-lg transition-colors">
                              Antworten
                            </button>
                            <button onClick={() => openCompose('forward', selectedEmail)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-lg transition-colors">
                              Weiterleiten
                            </button>
                          </div>
                        </div>`;
                        
code = code.replace(
  /<\/div>\s*<\/div>\s*\{selectedEvent && \(/,
  emailViewActions + '\n                      </div>\n      {selectedEvent && ('
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
