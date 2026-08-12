const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldGlobal = `    globalOnAddDocument = (doc: any) => {
      setDocuments(prev => [...prev, doc]);
    };`;

const newGlobal = `    globalOnAddDocument = (doc: any) => {
      setDocuments(prev => [...prev, doc]);
      if (doc.customerId) {
        if (doc.type === 'Anzahlungsrechnung' || doc.type === 'AZ') {
          updateCustomer(doc.customerId, { hasInvoiceCreated: true, arCreated: true });
        } else if (doc.type === 'Rechnung' || doc.type === 'RE') {
          updateCustomer(doc.customerId, { hasInvoiceCreated: true, reCreated: true });
        }
      }
    };`;
    
code = code.replace(oldGlobal, newGlobal);

fs.writeFileSync('src/App.tsx', code);
