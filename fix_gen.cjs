const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `  const handleGenerateDocument = () => {
    if (!editPDFCustomer) return;
    
    if (editPDFType === 'orientierung') {
      const { url } = generateOrientierungsangebotPDF(editPDFCustomer, editPDFItems, editPDFTotalM3, editPDFDocNumber, editPDFDocDate);
      if (globalOnAddDocument) {
        globalOnAddDocument(editPDFCustomer, 'Angebot', url, editPDFDocNumber);
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'anzahlung') {
      const { url } = generateAnzahlungsrechnungPDF(editPDFCustomer, editPDFItems, editPDFTotalM3, editPDFDocNumber, editPDFDocDate, calculatedAnzahlung);
      if (globalOnAddDocument) {
        globalOnAddDocument(editPDFCustomer, 'Anzahlungsrechnung', url, editPDFDocNumber);
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'rechnung') {
      const { url } = generateRechnungPDF(editPDFCustomer, editPDFItems, editPDFTotalM3, editPDFDocNumber, editPDFDocDate, editPDFLeistungsdatum, calculatedRestbetrag, alreadyPaidAmount);
      if (globalOnAddDocument) {
        globalOnAddDocument(editPDFCustomer, 'Rechnung', url, editPDFDocNumber);
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'lieferschein' && editLieferscheinJob) {
      const job = editLieferscheinJob;
      const workerDetails = editLieferscheinWorkers.map(w => ({ name: typeof w === 'string' ? w : w.name, times: '' }));
      const docNumber = editPDFDocNumber;
      
      const { url } = generateLieferscheinPDF(
        job.customerName,
        job.startAddress,
        job.endAddress,
        job.date,
        workerDetails,
        editLieferscheinNote,
        docNumber
      );
      
      setDocuments(prev => [...prev, {
        id: 'doc_' + Date.now(),
        customerId: job.customerId,
        customerName: job.customerName,
        type: 'Lieferschein',
        url: url,
        docNumber: docNumber,
        date: new Date().toISOString()
      }]);
      setActiveTab('dokumente');
    }
    
    setShowEditPDFModal(false);
  };`;

const replacement = `  const handleGenerateDocument = async () => {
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

if(code.indexOf(target.substring(0, 100)) !== -1) {
    code = code.replace(target, replacement);
    fs.writeFileSync('src/App.tsx', code);
    console.log("REPLACED");
} else {
    console.log("NOT FOUND");
}
