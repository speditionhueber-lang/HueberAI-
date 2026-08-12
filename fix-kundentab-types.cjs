const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const anchor = `  documents?: AppDocument[],
  onNavigateToMail?: (emailStr: string, openReply?: boolean) => void,
  onNavigateToCalendar?: (emailStr: string) => void
}) {`;

const newAnchor = `  documents?: AppDocument[],
  onUpdateDocument?: (doc: AppDocument) => void,
  onAddDocument?: (doc: AppDocument) => void,
  onNavigateToMail?: (emailStr: string, openReply?: boolean) => void,
  onNavigateToCalendar?: (emailStr: string) => void
}) {`;

code = code.replace(anchor, newAnchor);
fs.writeFileSync('src/App.tsx', code);
