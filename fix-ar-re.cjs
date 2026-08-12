const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Update document generation calls
code = code.replace(
  "updateCustomer(editPDFCustomer.id, { hasInvoiceCreated: true });",
  "updateCustomer(editPDFCustomer.id, { hasInvoiceCreated: true, arCreated: true });"
);
code = code.replace(
  "updateCustomer(editPDFCustomer.id, { hasInvoiceCreated: true });",
  "updateCustomer(editPDFCustomer.id, { hasInvoiceCreated: true, reCreated: true });"
);

// Update AR Button styling
const oldArButton = `                          className={\`px-1.5 py-0.5 rounded text-[10px] font-black transition-all border \${
                            (c.rechnungPaid || c.isCompleted)
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-xs'
                              : c.arPaid
                              ? 'bg-amber-400 hover:bg-amber-500 text-slate-900 border-amber-500 shadow-xs'
                              : c.hasInvoiceCreated
                              ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300'
                              : 'bg-white hover:bg-slate-50 text-slate-300 border-slate-200 hover:text-slate-400'
                          }\`}`;

const newArButton = `                          className={\`px-1.5 py-0.5 rounded text-[10px] font-black transition-all border \${
                            (c.rechnungPaid || c.isCompleted)
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-xs'
                              : c.arPaid
                              ? 'bg-amber-400 hover:bg-amber-500 text-slate-900 border-amber-500 shadow-xs'
                              : c.arCreated
                              ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300'
                              : 'bg-white hover:bg-slate-50 text-slate-300 border-slate-200 hover:text-slate-400'
                          }\`}`;

code = code.replace(oldArButton, newArButton);

// Update RE Button styling
const oldReButton = `                          className={\`px-1.5 py-0.5 rounded text-[10px] font-black transition-all border \${
                            (c.rechnungPaid || c.isCompleted)
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-xs'
                              : c.hasInvoiceCreated
                              ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300'
                              : 'bg-white hover:bg-slate-50 text-slate-300 border-slate-200 hover:text-slate-400'
                          }\`}`;

const newReButton = `                          className={\`px-1.5 py-0.5 rounded text-[10px] font-black transition-all border \${
                            (c.rechnungPaid || c.isCompleted)
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-xs'
                              : c.reCreated || c.hasInvoiceCreated
                              ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300'
                              : 'bg-white hover:bg-slate-50 text-slate-300 border-slate-200 hover:text-slate-400'
                          }\`}`;
                          
code = code.replace(oldReButton, newReButton);

fs.writeFileSync('src/App.tsx', code);
