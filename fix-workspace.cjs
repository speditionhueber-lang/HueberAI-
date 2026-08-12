const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /onUpdateDocument={\(updatedDoc\) => setDocuments\(prev => prev.map\(d => d.id === updatedDoc.id \? updatedDoc : d\)\)}\n\s+onAddDocument={\(newDoc\) => setDocuments\(prev => \[newDoc, \.\.\.prev\]\)}/g,
  'onUpdateDocument={onUpdateDocument}\n                  onAddDocument={onAddDocument}'
);

fs.writeFileSync('src/App.tsx', code);
