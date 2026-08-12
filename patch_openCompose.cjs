const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const oldCompose = `  const openCompose = (action: 'new' | 'reply' | 'forward', mail?: EmailMessage) => {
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
  };`;

const newCompose = `  const openCompose = (action: 'new' | 'reply' | 'replyAll' | 'forward', mail?: EmailMessage) => {
    setComposeAction(action as any);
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

code = code.replace(oldCompose, newCompose);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
