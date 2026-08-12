const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

code = code.replace(
  '      if (selectedEmail && selectedEmail.id === deleteEmailId) setSelectedEmail(null);',
  '      if (selectedEmailId === deleteEmailId) setSelectedEmailId(null);'
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
