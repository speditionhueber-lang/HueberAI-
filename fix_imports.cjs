const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// revert the bad import
code = code.replace(
  "Mail, Calendar, Paperclip, Download as CalendarIcon, Inbox, Send, FileText, Trash2,",
  "Mail, Calendar as CalendarIcon, Inbox, Send, FileText, Trash2, Paperclip, Download,"
);

// add token to handleEmailSelect
code = code.replace(
  "if (token) {",
  "const token = localStorage.getItem('ms_graph_access_token');\n    if (token) {"
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
