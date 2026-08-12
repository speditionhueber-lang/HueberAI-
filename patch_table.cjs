const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldThead = `                      <th className="py-3 px-4 w-12 text-center">#</th>
                      <th className="py-3 px-4">Leistungsbezeichnung</th>
                      <th className="py-3 px-4 w-24 text-center">Menge</th>
                      <th className="py-3 px-4 w-32 text-right">Einzelpreis (€)</th>
                      <th className="py-3 px-4 w-32 text-right">Gesamt (€)</th>
                      <th className="py-3 px-4 w-16 text-center">Aktion</th>`;

const newThead = `                      <th className="py-3 px-4 w-12 text-center">#</th>
                      <th className="py-3 px-4">Leistungsbezeichnung</th>
                      <th className="py-3 px-4 w-24 text-center">Menge</th>
                      {editPDFType === 'lieferschein' ? (
                        <th className="py-3 px-4 w-32 text-center">Montage</th>
                      ) : (
                        <>
                          <th className="py-3 px-4 w-32 text-right">Einzelpreis (€)</th>
                          <th className="py-3 px-4 w-32 text-right">Gesamt (€)</th>
                        </>
                      )}
                      <th className="py-3 px-4 w-16 text-center">Aktion</th>`;

code = code.replace(oldThead, newThead);

const oldTbody = `                        <td className="py-2 px-4 text-center">
                          <input 
                            type="number"
                            min="1"
                            value={item.quantity || ''}
                            onChange={(e) => handleUpdateEditItem(idx, { quantity: parseInt(e.target.value) || 1 })}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs font-bold focus:outline-indigo-500 text-center bg-white"
                          />
                        </td>
                        <td className="py-2 px-4 text-right">
                          <input 
                            type="text"
                            value={item.unitPrice || ''}
                            onChange={(e) => {
                              const val = e.target.value.replace(',', '.');
                              if (val === '' || val === '.') {
                                handleUpdateEditItem(idx, { unitPrice: 0 as any });
                              } else {
                                handleUpdateEditItem(idx, { unitPrice: parseFloat(val) || 0 });
                              }
                            }}
                            className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs font-bold focus:outline-indigo-500 text-right bg-white"
                          />
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-700">
                          {(item.quantity * item.unitPrice).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                        </td>
                        <td className="py-2 px-4 text-center">`;

const newTbody = `                        <td className="py-2 px-4 text-center">
                          <input 
                            type="number"
                            min="1"
                            value={item.quantity || ''}
                            onChange={(e) => handleUpdateEditItem(idx, { quantity: parseInt(e.target.value) || 1 })}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs font-bold focus:outline-indigo-500 text-center bg-white"
                          />
                        </td>
                        {editPDFType === 'lieferschein' ? (
                          <td className="py-2 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={(item as any).montage || false}
                              onChange={(e) => handleUpdateEditItem(idx, { montage: e.target.checked } as any)}
                              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                            />
                          </td>
                        ) : (
                          <>
                            <td className="py-2 px-4 text-right">
                              <input 
                                type="text"
                                value={item.unitPrice || ''}
                                onChange={(e) => {
                                  const val = e.target.value.replace(',', '.');
                                  if (val === '' || val === '.') {
                                    handleUpdateEditItem(idx, { unitPrice: 0 as any });
                                  } else {
                                    handleUpdateEditItem(idx, { unitPrice: parseFloat(val) || 0 });
                                  }
                                }}
                                className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs font-bold focus:outline-indigo-500 text-right bg-white"
                              />
                            </td>
                            <td className="py-3 px-4 text-right font-bold text-slate-700">
                              {(item.quantity * item.unitPrice).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                            </td>
                          </>
                        )}
                        <td className="py-2 px-4 text-center">`;

code = code.replace(oldTbody, newTbody);

// Update title logic
const oldTitle = `<span>{editPDFType === 'orientierung' ? 'Posten für Orientierungsangebot anpassen' : editPDFType === 'rechnung' ? 'Posten für Rechnung anpassen' : 'Posten für Anzahlungsrechnung anpassen'}</span>`;
const newTitle = `<span>{editPDFType === 'orientierung' ? 'Posten für Orientierungsangebot anpassen' : editPDFType === 'lieferschein' ? 'Posten für Lieferschein anpassen' : editPDFType === 'rechnung' ? 'Posten für Rechnung anpassen' : 'Posten für Anzahlungsrechnung anpassen'}</span>`;

code = code.replace(oldTitle, newTitle);

fs.writeFileSync('src/App.tsx', code);
