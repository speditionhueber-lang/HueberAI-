const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldTextarea = `                  <textarea
                    rows={4}
                    value={kiAufgabenliste || ''}
                    onChange={(e) => setKiAufgabenliste(e.target.value)}
                    placeholder="Wird automatisch anhand des Möbel-Inventars erstellt..."
                    className="w-full p-3 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />`;

const newTextarea = `                  <textarea
                    rows={4}
                    value={kiAufgabenliste || ''}
                    onChange={(e) => setKiAufgabenliste(e.target.value)}
                    onBlur={() => {
                      if (currentCustomer && currentCustomer.kiAufgabenliste !== kiAufgabenliste) {
                        updateCustomer(currentCustomer.id, { kiAufgabenliste }).catch(err => console.error(err));
                      }
                    }}
                    placeholder="Wird automatisch anhand des Möbel-Inventars erstellt..."
                    className="w-full p-3 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />`;

code = code.replace(oldTextarea, newTextarea);
fs.writeFileSync('src/App.tsx', code);
