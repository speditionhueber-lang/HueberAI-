const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const newFunction = `  const handleEmailSelect = async (mailId: string) => {
    setSelectedEmailId(mailId);
    const mail = emails.find(m => m.id === mailId);
    if (!mail) return;

    if (!mail.isRead) {
      setEmails(prev => prev.map(m => m.id === mailId ? { ...m, isRead: true } : m));
    }

    // Always fetch full details (including attachments) if we haven't yet or if we just want to ensure we have htmlBody.
    // Graph API sometimes truncates bodies in list view or we need attachments.
    if (token) {
      try {
        const detailRes = await fetch(\`https://graph.microsoft.com/v1.0/me/messages/\${mailId}?$select=id,body,hasAttachments&$expand=attachments\`, {
          headers: { Authorization: \`Bearer \${token}\` }
        });
        if (detailRes.ok) {
          const detailData = await detailRes.json();
          let htmlBody = undefined;
          let textBody = mail.body;
          if (detailData.body && detailData.body.contentType === 'html') {
            htmlBody = detailData.body.content;
          } else if (detailData.body && detailData.body.contentType === 'text') {
            textBody = detailData.body.content;
          }
          
          let attachments = [];
          if (detailData.attachments) {
            attachments = detailData.attachments.map((a: any) => ({
              id: a.id,
              name: a.name,
              contentType: a.contentType,
              size: a.size,
              contentBytes: a.contentBytes // base64 string
            }));
          }

          setEmails(prev => prev.map(m => m.id === mailId ? { 
            ...m, 
            htmlBody: htmlBody || m.htmlBody,
            body: textBody || m.body,
            attachments: attachments
          } : m));
        }
      } catch (err) {
        console.error('Error fetching email details:', err);
      }
    }
  };`;

// Insert after setActiveFolder
code = code.replace(
  "const [activeFolder, setActiveFolder] = useState<'inbox' | 'sent' | 'drafts' | 'trash'>('inbox');",
  "const [activeFolder, setActiveFolder] = useState<'inbox' | 'sent' | 'drafts' | 'trash'>('inbox');\n" + newFunction
);

// Replace onClick handler
code = code.replace(
  /onClick=\{\(\) => \{\s*setSelectedEmailId\(mail\.id\);\s*if \(\!mail\.isRead\) \{\s*setEmails\(prev => prev\.map\(m => m\.id === mail\.id \? \{ \.\.\.m, isRead: true \} : m\)\);\s*\}\s*\}\}/g,
  "onClick={() => handleEmailSelect(mail.id)}"
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
