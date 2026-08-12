const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// 1. Update openCompose to use composeBody for new text and composeQuoted for the quoted text
const oldOpen = `  const openCompose = (action: 'new' | 'reply' | 'replyAll' | 'forward', mail?: EmailMessage) => {
    setComposeAction(action);
    setComposeAttachments([]);
    if ((action === 'reply' || action === 'replyAll') && mail) {
      setComposeTo(mail.senderEmail);
      setComposeSubject(mail.subject.startsWith('Re:') || mail.subject.startsWith('RE:') || mail.subject.startsWith('AW:') ? mail.subject : 'Re: ' + mail.subject);
      
      const quotedBody = mail.htmlBody || (mail.body ? mail.body.replace(/\\n/g, '<br/>') : '');
      setComposeBody(\`<br/><br/><div class="gmail_quote"><div dir="ltr" class="gmail_attr">Am \${new Date(mail.timestamp).toLocaleString('de-DE')} schrieb \${mail.senderName} &lt;\${mail.senderEmail}&gt;:<br/></div><blockquote class="gmail_quote" style="margin:0px 0px 0px 0.8ex;border-left:1px solid rgb(204,204,204);padding-left:1ex">\${quotedBody}</blockquote></div>\`);
    } else if (action === 'forward' && mail) {
      setComposeTo('');
      setComposeSubject(mail.subject.startsWith('Fwd:') || mail.subject.startsWith('FW:') || mail.subject.startsWith('WG:') ? mail.subject : 'Fwd: ' + mail.subject);
      const forwardedBody = mail.htmlBody || (mail.body ? mail.body.replace(/\\n/g, '<br/>') : '');
      setComposeBody(\`<br/><br/><div dir="ltr">---------- Weitergeleitete Nachricht ----------<br/>Von: <b>\${mail.senderName}</b> &lt;\${mail.senderEmail}&gt;<br/>Datum: \${new Date(mail.timestamp).toLocaleString('de-DE')}<br/>Betreff: \${mail.subject}<br/>An: &lt;\${mail.recipientEmail}&gt;<br/></div><br/><div>\${forwardedBody}</div>\`);
    } else {
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
    }
    setShowComposeModal(true);
  };`;

const newOpen = `  const openCompose = (action: 'new' | 'reply' | 'replyAll' | 'forward', mail?: EmailMessage) => {
    setComposeAction(action);
    setComposeAttachments([]);
    setComposeBody('');
    if ((action === 'reply' || action === 'replyAll') && mail) {
      setComposeTo(mail.senderEmail);
      setComposeSubject(mail.subject.startsWith('Re:') || mail.subject.startsWith('RE:') || mail.subject.startsWith('AW:') ? mail.subject : 'Re: ' + mail.subject);
      
      const quotedBody = mail.htmlBody || (mail.body ? mail.body.replace(/\\n/g, '<br/>') : '');
      setComposeQuoted(\`<br/><br/><div class="gmail_quote"><div dir="ltr" class="gmail_attr">Am \${new Date(mail.timestamp).toLocaleString('de-DE')} schrieb \${mail.senderName} &lt;\${mail.senderEmail}&gt;:<br/></div><blockquote class="gmail_quote" style="margin:0px 0px 0px 0.8ex;border-left:1px solid rgb(204,204,204);padding-left:1ex">\${quotedBody}</blockquote></div>\`);
    } else if (action === 'forward' && mail) {
      setComposeTo('');
      setComposeSubject(mail.subject.startsWith('Fwd:') || mail.subject.startsWith('FW:') || mail.subject.startsWith('WG:') ? mail.subject : 'Fwd: ' + mail.subject);
      const forwardedBody = mail.htmlBody || (mail.body ? mail.body.replace(/\\n/g, '<br/>') : '');
      setComposeQuoted(\`<br/><br/><div dir="ltr">---------- Weitergeleitete Nachricht ----------<br/>Von: <b>\${mail.senderName}</b> &lt;\${mail.senderEmail}&gt;<br/>Datum: \${new Date(mail.timestamp).toLocaleString('de-DE')}<br/>Betreff: \${mail.subject}<br/>An: &lt;\${mail.recipientEmail}&gt;<br/></div><br/><div>\${forwardedBody}</div>\`);
    } else {
      setComposeTo('');
      setComposeSubject('');
      setComposeQuoted('');
    }
    setShowComposeModal(true);
  };`;

code = code.replace(oldOpen, newOpen);

// 2. Update handleSendEmail
const oldHandle = `  const handleSendEmail = async (isDraft: boolean = false) => {
    if (!composeTo || !composeSubject) return;
    setIsSending(true);
    const token = localStorage.getItem("ms_graph_access_token");

    const activeSignature = signatures.find(s => s.id === selectedSignatureId);
    const finalHtmlBody = composeBody + (activeSignature ? '<br/><br/>' + activeSignature.content : '');`;

const newHandle = `  const handleSendEmail = async (isDraft: boolean = false) => {
    if (!composeTo || !composeSubject) return;
    setIsSending(true);
    const token = localStorage.getItem("ms_graph_access_token");

    const activeSignature = signatures.find(s => s.id === selectedSignatureId);
    const finalHtmlBody = composeBody + (activeSignature ? '<br/><br/>' + activeSignature.content : '') + composeQuoted;`;

code = code.replace(oldHandle, newHandle);

// Update plain text fallback too
code = code.replace(
  `          body: composeBody.replace(/<[^>]+>/g, ''), // strip tags for plain text fallback display if needed
          htmlBody: finalHtmlBody,`,
  `          body: (composeBody + composeQuoted).replace(/<[^>]+>/g, ''), // strip tags for plain text fallback display if needed
          htmlBody: finalHtmlBody,`
);


// 3. Update Email Action Buttons
const oldButtons = `                    <div className="mt-6 flex items-center space-x-2">
                      <button onClick={() => openCompose('reply', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Reply className="w-4 h-4" />
                        <span>Antworten</span>
                      </button>
                      <button onClick={() => openCompose('replyAll', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <ReplyAll className="w-4 h-4" />
                        <span>Allen antworten</span>
                      </button>
                      <button onClick={() => openCompose('forward', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Forward className="w-4 h-4" />
                        <span>Weiterleiten</span>
                      </button>
                      <div className="flex-1"></div>
                      <button onClick={() => setDeleteEmailId(selectedEmail.id)} className="flex items-center space-x-2 px-4 py-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg text-sm font-semibold transition-colors">
                        <Trash2 className="w-4 h-4" />
                        <span>Löschen</span>
                      </button>
                    </div>`;

const newButtons = `                    <div className="mt-6 flex items-center space-x-3">
                      <button 
                        onClick={() => openCompose('reply', selectedEmail)} 
                        className="group relative flex items-center justify-center p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                      >
                        <Reply className="w-5 h-5" />
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10">
                          Antworten
                        </span>
                      </button>
                      <button 
                        onClick={() => openCompose('replyAll', selectedEmail)} 
                        className="group relative flex items-center justify-center p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                      >
                        <ReplyAll className="w-5 h-5" />
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10">
                          Allen antworten
                        </span>
                      </button>
                      <button 
                        onClick={() => openCompose('forward', selectedEmail)} 
                        className="group relative flex items-center justify-center p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                      >
                        <Forward className="w-5 h-5" />
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10">
                          Weiterleiten
                        </span>
                      </button>
                      <div className="flex-1"></div>
                      <button 
                        onClick={() => setDeleteEmailId(selectedEmail.id)} 
                        className="group relative flex items-center justify-center p-2.5 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-red-600 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10">
                          Löschen
                        </span>
                      </button>
                    </div>`;
                    
code = code.replace(oldButtons, newButtons);


// 4. Update the editor to include the composeQuoted underneath if it exists
const oldEditor = `                  <ReactQuill 
                    theme="snow" 
                    value={composeBody} 
                    onChange={setComposeBody} 
                    className="flex-1 flex flex-col h-full bg-white"
                    modules={{
                      toolbar: [
                        [{ 'font': [] }],
                        [{ 'size': ['small', false, 'large', 'huge'] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'color': [] }, { 'background': [] }],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        ['image', 'link'],
                        ['clean']
                      ]
                    }}
                  />
                </div>`;
                
const newEditor = `                  <ReactQuill 
                    theme="snow" 
                    value={composeBody} 
                    onChange={setComposeBody} 
                    className="flex-1 flex flex-col h-full bg-white"
                    modules={{
                      toolbar: [
                        [{ 'font': [] }],
                        [{ 'size': ['small', false, 'large', 'huge'] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'color': [] }, { 'background': [] }],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        ['image', 'link'],
                        ['clean']
                      ]
                    }}
                  />
                  {composeQuoted && (
                    <div 
                      className="p-4 bg-slate-50 border-t border-slate-200 text-sm overflow-hidden opacity-75 max-h-48 overflow-y-auto"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(composeQuoted) }}
                    />
                  )}
                </div>`;

code = code.replace(oldEditor, newEditor);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
