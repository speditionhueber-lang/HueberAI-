const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target1 = `  const handleSendEmail = async (isDraft: boolean = false) => {
    if (!composeTo || !composeSubject) return;
    setIsSending(true);
    try {`;
      
const replacement1 = `  const handleSendEmail = async (isDraft: boolean = false) => {
    if (!composeTo || !composeSubject) return;
    setIsSending(true);
    const token = localStorage.getItem('ms_graph_access_token');
    try {`;
      
code = code.replace(target1, replacement1);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
