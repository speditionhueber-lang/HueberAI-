const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const oldOpen = `  const openCompose = (action: 'new' | 'reply' | 'replyAll' | 'forward', mail?: EmailMessage) => {
    setComposeAction(action);
    setComposeAttachments([]);
    if ((action === 'reply' || action === 'replyAll') && mail) {
      setComposeTo(mail.senderEmail);
      // For replyAll, you'd usually also include other recipients. Here we just fallback to sender for simplicity if not fully parsed.
      setComposeSubject(mail.subject.startsWith('Re:') || mail.subject.startsWith('RE:') || mail.subject.startsWith('AW:') ? mail.subject : 'Re: ' + mail.subject);
      const plainBody = mail.body ? mail.body.replace(/\\n/g, '\\n> ') : '';
      setComposeBody(\`\\n\\nAm \${new Date(mail.timestamp).toLocaleString('de-DE')} schrieb \${mail.senderName}:\\n> \${plainBody}\`);
    } else if (action === 'forward' && mail) {
      setComposeTo('');
      setComposeSubject(mail.subject.startsWith('Fwd:') || mail.subject.startsWith('FW:') || mail.subject.startsWith('WG:') ? mail.subject : 'Fwd: ' + mail.subject);
      setComposeBody(\`\\n\\n---------- Weitergeleitete Nachricht ----------\\nVon: \${mail.senderName} <\${mail.senderEmail}>\\nDatum: \${new Date(mail.timestamp).toLocaleString('de-DE')}\\nBetreff: \${mail.subject}\\n\\n\${mail.body || ''}\`);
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

code = code.replace(oldOpen, newOpen);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
