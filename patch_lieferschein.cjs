const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add editPDFType 'lieferschein'
code = code.replace(
  /const \[editPDFType, setEditPDFType\] = useState\<'orientierung' \| 'anzahlung' \| 'rechnung' \| 'storno'\>\('orientierung'\);/,
  "const [editPDFType, setEditPDFType] = useState<'orientierung' | 'anzahlung' | 'rechnung' | 'storno' | 'lieferschein'>('orientierung');\n  const [editLieferscheinJob, setEditLieferscheinJob] = useState<any>(null);\n  const [editLieferscheinWorkers, setEditLieferscheinWorkers] = useState<string[]>([]);\n  const [editLieferscheinNote, setEditLieferscheinNote] = useState('');"
);

// 2. Define global trigger
code = code.replace(
  /let globalOnTriggerOrientierungsangebot: \(.*?\nlet globalOnTriggerAnzahlungsrechnung: \(.*?\nlet globalOnTriggerRechnung: \(.*?\nlet globalOnAddDocument: \(.*?\n/,
  "let globalOnTriggerOrientierungsangebot: (customer: Customer, items: any[], totalM3: number) => void;\nlet globalOnTriggerAnzahlungsrechnung: (customer: Customer, items: any[], totalM3: number, anzahlung: number, restbetrag: number) => void;\nlet globalOnTriggerRechnung: (customer: Customer, items: any[], totalM3: number, anzahlung: number, restbetrag: number) => void;\nlet globalOnTriggerLieferschein: (customer: Customer, job: any, items: any[], workers: string[], note: string) => void;\nlet globalOnAddDocument: (doc: any) => void;\n"
);

// 3. Add to useEffect
const ueBlock = `    globalOnTriggerRechnung = (customer, items, totalM3, anzahlung, restbetrag) => {
      setEditPDFCustomer(customer);
      setEditPDFItems(items.map(item => ({ ...item })));
      setEditPDFTotalM3(totalM3);
      setEditPDFAnzahlung(anzahlung);
      setEditPDFRestbetrag(restbetrag);
      setEditPDFType('rechnung');
      setEditPDFDocNumber(getNextDocNumber('rechnung', customer.id));
      setAlreadyPaidAmount(anzahlung);
      setEditPDFDocDate(new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }));
      setEditPDFLeistungsdatum(customer.umzugsdetails?.gewuenschterUmzugstermin || '');
      setShowEditPDFModal(true);
    };`;

const nueBlock = `${ueBlock}

    globalOnTriggerLieferschein = (customer, job, items, workers, note) => {
      setEditPDFCustomer(customer);
      setEditPDFItems(items.map((item, idx) => ({ id: 'ls-item-' + idx, description: item.name, quantity: parseInt(item.count) || 1, unitPrice: 0, montage: !!item.montage } as any)));
      setEditPDFTotalM3(job.totalM3 || 0);
      setEditLieferscheinJob(job);
      setEditLieferscheinWorkers(workers);
      setEditLieferscheinNote(note);
      setEditPDFType('lieferschein');
      setEditPDFDocNumber('LS-' + (customer.id ? String(customer.id).replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() : '001'));
      setEditPDFDocDate(new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }));
      setEditPDFLeistungsdatum(customer.umzugsdetails?.gewuenschterUmzugstermin || '');
      setShowEditPDFModal(true);
    };`;

code = code.replace(ueBlock, nueBlock);

fs.writeFileSync('src/App.tsx', code);
