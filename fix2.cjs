const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `                <p className="text-xs text-slate-500">Ausstellungsdatum: {activeInv.issuedAt} {activeInv.paidAt ? \`| Bezahlt am: \${activeInv.paidAt}\` : ''}</p>
              </div>
              <div className="flex items-center space-x-3">`;
              
const replacement = `                <p className="text-xs text-slate-500">Ausstellungsdatum: {activeInv.issuedAt} {activeInv.paidAt ? \`| Bezahlt am: \${activeInv.paidAt}\` : ''}</p>
              </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">`;
              
code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
