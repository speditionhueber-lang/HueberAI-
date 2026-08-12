const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target = `  const openCompose = (action: 'new' | 'reply' | 'forward', mail?: EmailMessage) => {`;
const replacement = `  const handleDeleteEmail = () => {
    if (deleteEmailId) {
      setEmails(emails.filter(e => e.id !== deleteEmailId));
      if (selectedEmail && selectedEmail.id === deleteEmailId) setSelectedEmail(null);
      setDeleteEmailId(null);
    }
  };

  const openCompose = (action: 'new' | 'reply' | 'forward', mail?: EmailMessage) => {`;
  
code = code.replace(target, replacement);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
