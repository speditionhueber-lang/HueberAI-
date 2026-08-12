const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  '<p className="text-xs text-slate-500">Ausstellungsdatum: {activeInv.issuedAt} {activeInv.paidAt ? `| Bezahlt am: ${activeInv.paidAt}` : \'\'}</p>\n              </div>\n              <div className="flex items-center space-x-3">',
  '<p className="text-xs text-slate-500">Ausstellungsdatum: {activeInv.issuedAt} {activeInv.paidAt ? `| Bezahlt am: ${activeInv.paidAt}` : \'\'}</p>\n              </div>\n              </div>\n              <div className="flex flex-wrap items-center gap-2">'
);

fs.writeFileSync('src/App.tsx', code);
