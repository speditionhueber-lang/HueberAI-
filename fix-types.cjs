const fs = require('fs');
let content = fs.readFileSync('src/lib/types.ts', 'utf8');
if (!content.includes('AppDocument')) {
  content += `\nexport type AppDocument = {
    id: string;
    customerId: string;
    customerName: string;
    type: 'Orientierungsangebot' | 'Anzahlungsrechnung' | 'Rechnung' | 'Lieferschein' | 'Sonstiges';
    docNumber: string;
    date: string;
    amount?: number;
  };\n`;
  fs.writeFileSync('src/lib/types.ts', content);
}
