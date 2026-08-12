const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `      const { dataUrl } = await generateLieferscheinPDF(
        editPDFCustomer,
        job as any,
        [],
        workerNames,
        editLieferscheinNote,
        logoBase64,
        'save',
        editPDFDocNumber,
        editPDFTotalM3,
        '08:00',
        '16:00',
        '3,5t LKW',
        '750 kg'
      );`;

const replacement = `      const { dataUrl } = await generateLieferscheinPDF(
        editPDFCustomer,
        job as any,
        [],
        workerNames,
        editLieferscheinNote,
        logoBase64,
        'save',
        editPDFDocNumber,
        editPDFTotalM3,
        '08:00',
        '16:00',
        undefined,
        undefined,
        {
          fahrzeuge: '3,5t LKW',
          gesamtgewicht: '750 kg'
        }
      );`;

code = code.replace(target, replacement);

fs.writeFileSync('src/App.tsx', code);
