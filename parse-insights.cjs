const fs = require('fs');
let code = fs.readFileSync('src/components/WorkspaceAIChat.tsx', 'utf8');

// The messages mapping needs to parse <NEW_INSIGHT>
const msgMapOld = `{msg.content.split('\\n').map((line, i) => (
                    <p key={i} className={\`\${i > 0 ? 'mt-2' : ''} text-sm leading-relaxed\`}>
                      {line}
                    </p>
                  ))}`;

const msgMapNew = `{(() => {
                    const insightMatch = msg.content.match(/<NEW_INSIGHT>(.*?)<\\/NEW_INSIGHT>/s);
                    const cleanContent = msg.content.replace(/<NEW_INSIGHT>.*?<\\/NEW_INSIGHT>/s, '').trim();
                    
                    return (
                      <div className="flex flex-col space-y-3">
                        {cleanContent && (
                          <div className="space-y-2">
                            {cleanContent.split('\\n').map((line, i) => (
                              <p key={i} className="text-sm leading-relaxed">{line}</p>
                            ))}
                          </div>
                        )}
                        {insightMatch && insightMatch[1] && msg.role === 'assistant' && (
                           <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                             <div className="flex items-center space-x-2 text-indigo-800 mb-2">
                               <Brain className="w-4 h-4" />
                               <span className="font-bold text-xs">Neue Erkenntnis erkannt</span>
                             </div>
                             <p className="text-sm text-indigo-900 mb-3 italic">"{insightMatch[1].trim()}"</p>
                             <div className="flex flex-wrap gap-2">
                               <button onClick={() => {
                                  // Accept
                                  const current = JSON.parse(localStorage.getItem('company_brain') || '{}');
                                  current.knowledgeBase = [...(current.knowledgeBase || []), insightMatch[1].trim()];
                                  if (current.knowledgeBase.length > 100) current.knowledgeBase.shift();
                                  current.xp = (current.xp || 0) + 20;
                                  if (current.xp >= (current.level || 1) * 50) {
                                    current.level = (current.level || 1) + 1;
                                    current.xp = 0;
                                  }
                                  localStorage.setItem('company_brain', JSON.stringify(current));
                                  window.dispatchEvent(new CustomEvent('brain_updated', { detail: current }));
                                  alert('Erkenntnis zum Unternehmens-Gedächtnis hinzugefügt.');
                               }} className="px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold rounded shadow-sm transition-colors">
                                 Ja, übernehmen
                               </button>
                               <button onClick={() => {
                                  alert('Erkenntnis verworfen.');
                               }} className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded shadow-sm transition-colors">
                                 Nein, falsch
                               </button>
                               <button onClick={() => {
                                  alert('Weitere Daten werden in zukünftigen Konversationen gesammelt, bevor dies gelernt wird.');
                               }} className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded shadow-sm transition-colors">
                                 Erst analysieren
                               </button>
                             </div>
                           </div>
                        )}
                      </div>
                    );
                  })()}`;

code = code.replace(msgMapOld, msgMapNew);
fs.writeFileSync('src/components/WorkspaceAIChat.tsx', code);
