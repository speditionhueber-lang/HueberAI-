const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

code = code.replace(
`      const mailRes = await fetch('https://graph.microsoft.com/v1.0/me/messages?$top=50&$orderby=receivedDateTime DESC', {
        headers: { Authorization: \`Bearer \${token}\` }
      });
      if (mailRes.ok) {
        const mailData = await mailRes.json();
        const mappedEmails = mailData.value.map((m: any) => ({
          id: m.id,
          folder: 'inbox',
          senderName: m.from?.emailAddress?.name || 'Unbekannt',
          senderEmail: m.from?.emailAddress?.address || '',
          recipientEmail: m.toRecipients?.[0]?.emailAddress?.address || '',
          subject: m.subject || '(Ohne Betreff)',
          body: m.bodyPreview || '',
          timestamp: m.receivedDateTime,
          isRead: m.isRead,
          category: 'Allgemein'
        }));
        setEmails(mappedEmails);
      }`,
`      const mailRes = await fetch('https://graph.microsoft.com/v1.0/me/messages?$top=50&$orderby=receivedDateTime DESC&$select=id,from,toRecipients,subject,body,bodyPreview,receivedDateTime,isRead,hasAttachments,categories', {
        headers: { Authorization: \`Bearer \${token}\` }
      });
      if (mailRes.ok) {
        const mailData = await mailRes.json();
        const mappedEmails = mailData.value.map((m: any) => {
          let htmlBody = undefined;
          let textBody = m.bodyPreview || '';
          if (m.body && m.body.contentType === 'html') {
            htmlBody = m.body.content;
            // Fallback text body could be extracted from HTML if bodyPreview is empty, but bodyPreview is usually fine
          } else if (m.body && m.body.contentType === 'text') {
            textBody = m.body.content;
          }
          
          return {
            id: m.id,
            folder: 'inbox',
            senderName: m.from?.emailAddress?.name || 'Unbekannt',
            senderEmail: m.from?.emailAddress?.address || '',
            recipientEmail: m.toRecipients?.[0]?.emailAddress?.address || '',
            subject: m.subject || '(Ohne Betreff)',
            body: textBody,
            htmlBody: htmlBody,
            timestamp: m.receivedDateTime,
            isRead: m.isRead,
            category: 'Allgemein',
            hasAttachment: m.hasAttachments,
            attachments: []
          };
        });
        setEmails(mappedEmails);
      }`
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
