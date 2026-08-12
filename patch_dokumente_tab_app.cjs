const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  'documents={documents}',
  'documents={documents}\n                  onDeleteDocument={(id) => setDocuments(prev => prev.filter(d => d.id !== id))}'
);

fs.writeFileSync('src/App.tsx', code);
