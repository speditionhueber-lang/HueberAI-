const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /const handleGenerateDocument = \(\) => \{[\s\S]*?setShowEditPDFModal\(false\);\n  \};/;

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
      const workerNames = editLieferscheinWorkers.map(w => typeof w === 'string' ? w : (w as any).name);
      
      const { dataUrl } = await generateLieferscheinPDF(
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
      );
      
      setDocuments(prev => [...prev, {
        id: 'doc_' + Date.now(),
        customerId: job.customerId,
        customerName: job.customerName,
        type: 'Lieferschein',
        url: dataUrl,
        docNumber: editPDFDocNumber,
        date: new Date().toISOString()
      }]);
      setActiveTab('dokumente');
    }
    
    setShowEditPDFModal(false);
  };`;

if (code.match(regex)) {
  code = code.replace(regex, replacement);
  fs.writeFileSync('src/App.tsx', code);
  console.log("REPLACED handleGenerateDocument");
} else {
  console.log("REGEX NOT MATCHED");
}
