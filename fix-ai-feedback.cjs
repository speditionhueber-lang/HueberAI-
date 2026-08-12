const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const regex = /\{\!item\.feedback \? \([\s\S]*?\}\)\n\s*\}\n\s*<\/div>/;

const newBlock = `{!item.feedback ? (
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'submitted';
                    setErledigteItems(newItems);
                    emitBrainKnowledge(\`Feedback: Die KI hat eine Aufgabe 'Gut' erledigt (\${item.actionLabel}).\`, 5);
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    👍 Gut
                  </button>
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'needs_improvement';
                    setErledigteItems(newItems);
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    👎 Nicht gut
                  </button>
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'submitted';
                    setErledigteItems(newItems);
                    emitBrainKnowledge(\`Feedback: Die KI hat eine Aufgabe 'Genau richtig' erledigt (\${item.actionLabel}).\`, 10);
                  }} className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded flex items-center transition-colors">
                    ⭐ Genau richtig
                  </button>
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'needs_improvement';
                    setErledigteItems(newItems);
                  }} className="px-3 py-1.5 bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 text-xs font-bold rounded flex items-center transition-colors">
                    🔧 Verbessern
                  </button>
                </div>
              ) : item.feedback === 'needs_improvement' ? (
                <div className="space-y-2">
                  <textarea 
                    placeholder="Was hätte ich anders machen sollen? (Das hilft mir, mein Modell anzupassen)" 
                    className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-indigo-500" 
                    rows={2} 
                    onChange={(e) => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedbackText = e.target.value;
                      setErledigteItems(newItems);
                    }}
                  />
                  <div className="flex space-x-2">
                    <button onClick={() => {
                      emitBrainKnowledge(\`Der User hat Verbesserungspotenzial gemeldet: \${item.feedbackText || 'ohne Begründung'} (Aktion: \${item.actionLabel})\`, 15);
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = 'submitted';
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded">Speichern & Lernen</button>
                    <button onClick={() => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = undefined;
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded">Abbrechen</button>
                  </div>
                </div>
              ) : (
                <span className="text-xs font-medium text-emerald-600">Feedback gespeichert! Das hilft mir, das Unternehmen besser zu verstehen.</span>
              )}
            </div>`;

code = code.replace(regex, newBlock);
fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
