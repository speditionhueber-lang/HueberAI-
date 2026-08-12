const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target1 = `} from 'lucide-react';`;
const replacement1 = `X } from 'lucide-react';\nimport { GlobalDeleteDialog } from '@/src/components/GlobalDeleteDialog';`;
code = code.replace(target1, replacement1);

const target2 = `  const handleDeleteSelected = () => {`;
const replacement2 = `  const handleDeleteEmail = () => {
    if (deleteEmailId) {
      setEmails(emails.filter(e => e.id !== deleteEmailId));
      if (selectedEmail && selectedEmail.id === deleteEmailId) setSelectedEmail(null);
      setDeleteEmailId(null);
    }
  };
  const handleDeleteSelected = () => {`;
  
code = code.replace(target2, replacement2);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
