const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldExport = `                    } else if (editPDFType === 'rechnung') {
                      const finalRest = finalSubtotal - alreadyPaidAmount;
                      generateInvoicePDF(
                        editPDFCustomer!,
                        editPDFItems,
                        null,
                        'download',
                        editPDFDocNumber,
                        editPDFTotalM3,
                        editPDFLeistungsdatum,
                        alreadyPaidAmount,
                        finalRest,
                        undefined,
                        editPDFDocDate
                      );
                    }`;

const newExport = `                    } else if (editPDFType === 'rechnung') {
                      const finalRest = finalSubtotal - alreadyPaidAmount;
                      generateInvoicePDF(
                        editPDFCustomer!,
                        editPDFItems,
                        null,
                        'download',
                        editPDFDocNumber,
                        editPDFTotalM3,
                        editPDFLeistungsdatum,
                        alreadyPaidAmount,
                        finalRest,
                        undefined,
                        editPDFDocDate
                      );
                    } else if (editPDFType === 'lieferschein') {
                      generateLieferscheinPDF(
                        editPDFCustomer!,
                        editLieferscheinJob,
                        editPDFItems.map(item => ({ name: item.description, count: String(item.quantity), montage: (item as any).montage })),
                        editLieferscheinWorkers,
                        editLieferscheinNote,
                        null,
                        'download',
                        editPDFDocNumber,
                        editPDFTotalM3,
                        editLieferscheinJob?.startTime || '08:00',
                        editLieferscheinJob?.endTime || '16:00'
                      );
                    }`;

code = code.replace(oldExport, newExport);
fs.writeFileSync('src/App.tsx', code);
