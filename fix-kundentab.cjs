const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const anchor = `  documents = [],
  onNavigateToMail,
  onNavigateToCalendar
}: { 
  customers: Customer[], 
  loading: boolean,
  searchQuery: string,
  setSearchQuery: (s: string) => void,
  activeCustomer: Customer | null,
  onSelect: (c: Customer | null) => void,
  onEditCustomer?: (c: Customer) => void,
  onDeleteCustomer?: (id: string) => void,
  emails?: any[],
  calendarEvents?: any[],
  documents?: AppDocument[],
  onNavigateToMail?: (email: string, openReply?: boolean) => void,
  onNavigateToCalendar?: (email: string) => void
}) {`;

const newAnchor = `  documents = [],
  onUpdateDocument,
  onAddDocument,
  onNavigateToMail,
  onNavigateToCalendar
}: { 
  customers: Customer[], 
  loading: boolean,
  searchQuery: string,
  setSearchQuery: (s: string) => void,
  activeCustomer: Customer | null,
  onSelect: (c: Customer | null) => void,
  onEditCustomer?: (c: Customer) => void,
  onDeleteCustomer?: (id: string) => void,
  emails?: any[],
  calendarEvents?: any[],
  documents?: AppDocument[],
  onUpdateDocument?: (doc: AppDocument) => void,
  onAddDocument?: (doc: AppDocument) => void,
  onNavigateToMail?: (email: string, openReply?: boolean) => void,
  onNavigateToCalendar?: (email: string) => void
}) {`;

code = code.replace(anchor, newAnchor);
fs.writeFileSync('src/App.tsx', code);
