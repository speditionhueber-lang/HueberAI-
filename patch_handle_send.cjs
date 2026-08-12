const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const oldHandle = `  // Helpers for Mail
  
  const signature = \`\\n\\n--\\nMit freundlichen Grüßen\\n\\nTeam Spedition Hueber\\nTel: +43 650 9148281\\nE-Mail: office@spedition-hueber.at\\nWeb: www.spedition-hueber.at\`;

  const handleSendEmail = async (isDraft: boolean = false) => {
    if (!composeTo || !composeSubject) return;
    setIsSending(true);
    const token = localStorage.getItem("ms_graph_access_token");

    try {
      const messageBody = {
        message: {
          subject: composeSubject,
          body: {
            contentType: "Text",
            content: composeBody + signature
          },`;

const newHandle = `  // Helpers for Mail
  
  const handleSendEmail = async (isDraft: boolean = false) => {
    if (!composeTo || !composeSubject) return;
    setIsSending(true);
    const token = localStorage.getItem("ms_graph_access_token");

    const activeSignature = signatures.find(s => s.id === selectedSignatureId);
    const finalHtmlBody = composeBody + (activeSignature ? '<br/><br/>' + activeSignature.content : '');

    try {
      const messageBody = {
        message: {
          subject: composeSubject,
          body: {
            contentType: "HTML",
            content: finalHtmlBody
          },`;

code = code.replace(oldHandle, newHandle);

// Also need to patch the fallback local email push if token doesn't exist
const oldFallback = `        const newMail: EmailMessage = {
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
        };`;

const newFallback = `        const newMail: EmailMessage = {
          id: 'mail-' + Date.now(),
          folder: isDraft ? 'drafts' : 'sent',
          senderName: 'Spedition Hueber Office',
          senderEmail: 'office@spedition-hueber.at',
          recipientEmail: composeTo,
          subject: composeSubject,
          body: composeBody.replace(/<[^>]+>/g, ''), // strip tags for plain text fallback display if needed
          htmlBody: finalHtmlBody,
          timestamp: new Date().toISOString(),
          isRead: true,
          category: 'Allgemein'
        };`;

code = code.replace(oldFallback, newFallback);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
