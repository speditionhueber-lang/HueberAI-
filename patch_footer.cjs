const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldFooter = `              <div className="space-y-1">
                <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Zusammenfassung (Echtzeit)</div>
                <div className="text-base font-extrabold text-slate-800">
                  Gesamtsumme: {' '}
                  <span className="text-indigo-600 font-black">
                    {editPDFItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                  </span>
                </div>`;

const newFooter = `              <div className="space-y-1">
                {editPDFType !== 'lieferschein' && (
                  <>
                    <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Zusammenfassung (Echtzeit)</div>
                    <div className="text-base font-extrabold text-slate-800">
                      Gesamtsumme: {' '}
                      <span className="text-indigo-600 font-black">
                        {editPDFItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                      </span>
                    </div>
                  </>
                )}`;

code = code.replace(oldFooter, newFooter);
fs.writeFileSync('src/App.tsx', code);
