const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add import
code = code.replace(
  "import { useCustomer } from './lib/CustomerContext';",
  "import { useCustomer } from './lib/CustomerContext';\nimport { emitBrainKnowledge } from './lib/useCompanyBrain';"
);

// Add to save PDF or generate PDF
const oldSavePdf = `globalOnAddDocument({
          id: 'doc_' + Date.now(),
          customerId: editPDFCustomer.id,
          customerName: editPDFCustomer.name,
          type: 'Angebot',`;

const newSavePdf = `emitBrainKnowledge(\`Ein Orientierungsangebot wurde kalkuliert. Gesamtsumme: \${finalSubtotal}€ (davon Anzahlung: \${finalSubtotal * (anzahlungPercent / 100)}€)\`, 10);
        globalOnAddDocument({
          id: 'doc_' + Date.now(),
          customerId: editPDFCustomer.id,
          customerName: editPDFCustomer.name,
          type: 'Angebot',`;
          
code = code.replace(oldSavePdf, newSavePdf);

fs.writeFileSync('src/App.tsx', code);
