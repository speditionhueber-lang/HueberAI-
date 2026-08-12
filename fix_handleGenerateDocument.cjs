const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = /const handleGenerateDocument = \(\) => \{\s+if \(!editPDFCustomer\) return;\s+if \(editPDFType === 'orientierung'\) \{([\s\S]*?)setShowEditPDFModal\(false\);\s+\};/m;

const replacement = `const handleGenerateDocument = async () => {
    if (!editPDFCustomer) return;
    
    if (editPDFType === 'orientierung') {
      const { dataUrl } = await generateOrientierungsangebotPDF(editPDFCustomer, editPDFItems, logoBase64, 'save', editPDFDocNumber, editPDFTotalM3, undefined, undefined, editPDFDocDate);
      if (globalOnAddDocument) {
        globalOnAddDocument({
          id: 'doc_' + Date.now(),
          customerId: editPDFCustomer.id,
          customerName: editPDFCustomer.name,
          type: 'Angebot',
          url: dataUrl,
          docNumber: editPDFDocNumber,
          date: new Date().toISOString()
        });
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'anzahlung') {
      const { dataUrl } = await generateOfferPDF(editPDFCustomer, editPDFItems, logoBase64, 'save', null, editPDFDocNumber, editPDFTotalM3, undefined, calculatedAnzahlung, calculatedRestbetrag, undefined, editPDFDocDate);
      if (globalOnAddDocument) {
        globalOnAddDocument({
          id: 'doc_' + Date.now(),
          customerId: editPDFCustomer.id,
          customerName: editPDFCustomer.name,
          type: 'Anzahlungsrechnung',
          url: dataUrl,
          docNumber: editPDFDocNumber,
          date: new Date().toISOString()
        });
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'rechnung') {
      const { dataUrl } = await generateInvoicePDF(editPDFCustomer, editPDFItems, logoBase64, 'save', editPDFDocNumber, editPDFTotalM3, editPDFLeistungsdatum, calculatedAnzahlung, calculatedRestbetrag, undefined, editPDFDocDate);
      if (globalOnAddDocument) {
        globalOnAddDocument({
          id: 'doc_' + Date.now(),
          customerId: editPDFCustomer.id,
          customerName: editPDFCustomer.name,
          type: 'Rechnung',
          url: dataUrl,
          docNumber: editPDFDocNumber,
          date: new Date().toISOString()
        });
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'lieferschein' && editLieferscheinJob) {
      const job = editLieferscheinJob;
      
      const { dataUrl } = await generateLieferscheinPDF(
        editPDFCustomer,
        job as any, // casting job to bypass job typing issue temporarily
        [], // empty gegenstaende
        editLieferscheinWorkers.map(w => typeof w === 'string' ? w : w.name),
        editLieferscheinNote,
        logoBase64,
        'save',
        editPDFDocNumber,
        editPDFTotalM3,
        '08:00', // default start time
        '16:00', // default end time
        '3,5t LKW', // customVehicle
        '750 kg' // totalKg
      );
      
      if (globalOnAddDocument) {
        globalOnAddDocument({
          id: 'doc_' + Date.now(),
          customerId: editPDFCustomer.id,
          customerName: editPDFCustomer.name,
          type: 'Lieferschein',
          url: dataUrl,
          docNumber: editPDFDocNumber,
          date: new Date().toISOString()
        });
      }
      setActiveTab('dokumente');
    }
    
    setShowEditPDFModal(false);
  };`;
  
code = code.replace(target, replacement);

fs.writeFileSync('src/App.tsx', code);
