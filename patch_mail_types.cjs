const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

code = code.replace(
`export interface EmailMessage {
  id: string;
  folder: 'inbox' | 'sent' | 'drafts' | 'trash';
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  subject: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  category: EmailCategoryType;
  hasAttachment?: boolean;
}`,
`export interface EmailAttachment {
  id: string;
  name: string;
  contentType: string;
  size: number;
  contentBytes?: string;
}

export interface EmailMessage {
  id: string;
  folder: 'inbox' | 'sent' | 'drafts' | 'trash';
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  subject: string;
  body: string;
  htmlBody?: string;
  timestamp: string;
  isRead: boolean;
  category: EmailCategoryType;
  hasAttachment?: boolean;
  attachments?: EmailAttachment[];
}`
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
