const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the simple onAddDocument callbacks in App.tsx with a smart one
const simpleCallback1 = `onAddDocument={(newDoc) => setDocuments(prev => [newDoc, ...prev])}`;
const smartCallback = `onAddDocument={(newDoc) => {
                    setDocuments(prev => [newDoc, ...prev]);
                    if (newDoc.customerId) {
                      if (newDoc.type === 'Anzahlungsrechnung' || newDoc.type === 'AZ') {
                        updateCustomer(newDoc.customerId, { hasInvoiceCreated: true, arCreated: true });
                      } else if (newDoc.type === 'Rechnung' || newDoc.type === 'RE') {
                        updateCustomer(newDoc.customerId, { hasInvoiceCreated: true, reCreated: true });
                      }
                    }
                  }}`;

code = code.replace(/onAddDocument={\(newDoc\) => setDocuments\(prev => \[newDoc, \.\.\.prev\]\)}/g, smartCallback);

fs.writeFileSync('src/App.tsx', code);
