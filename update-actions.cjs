const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const regex = /<div className="p-4 bg-slate-50\/50 flex flex-wrap gap-2">\s*<button[\s\S]*?Nichts unternehmen\s*<\/button>\s*<\/div>/;

const replacement = `<div className="p-4 bg-slate-50/50 flex flex-wrap gap-2">
                {item.actions && item.actions.length > 0 ? item.actions.map((action: any, i: number) => (
                  <button 
                    key={i}
                    onClick={() => handleAction(item, action.type, action.mailDraft, action.label)}
                    className={
                      i === 0 
                      ? "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                      : "px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                    }
                  >
                    {action.type === 'mail' && <Mail className="w-4 h-4 mr-1.5" />}
                    {action.type === 'open' && <Mail className="w-4 h-4 mr-1.5" />}
                    {action.type === 'pay' && <QrCode className="w-4 h-4 mr-1.5" />}
                    {action.type === 'ignore' && <Trash2 className="w-4 h-4 mr-1.5 text-slate-400" />}
                    {action.label}
                  </button>
                )) : (
                  <>
                    <button 
                      onClick={() => handleAction(item, 'mail', {
                        to: item.sender,
                        subject: 'KI-Antwort',
                        body: 'Generierte Antwort...'
                      }, 'KI-Antwort generiert')} 
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors"
                    >
                      <Mail className="w-4 h-4 mr-1.5" /> KI-Antwort generiert
                    </button>
                    <button onClick={() => handleAction(item, 'ignore', null, 'Ignorieren')} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-500 text-sm font-bold rounded-lg shadow-sm flex items-center transition-colors">
                      <ArrowRight className="w-4 h-4 mr-1.5 text-slate-400" /> Nichts unternehmen
                    </button>
                  </>
                )}
              </div>`;

code = code.replace(regex, replacement);

fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
