const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const anchor = `      )}

      {showMailModal && (`;

const erledigtContent = `
        {activeTab === 'erledigt' && erledigteItems.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            <CheckCircle className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Noch keine Elemente bearbeitet.</p>
          </div>
        )}
        
        {activeTab === 'erledigt' && erledigteItems.map((item, idx) => (
          <div key={idx} className="bg-white border border-emerald-200 rounded-2xl shadow-sm overflow-hidden mb-4">
            <div className="p-5 border-b border-slate-100">
              <div className="flex justify-between items-start mb-2">
                <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded tracking-wider">Erledigt: {item.actionLabel}</span>
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-1">{item.originalItem?.sender || 'Unbekannt'}: {item.originalItem?.subject || 'Kein Betreff'}</h3>
              <p className="text-sm text-slate-500 line-clamp-1 italic">"{item.originalItem?.content || ''}"</p>
            </div>
            <div className="p-4 bg-slate-50 flex flex-col space-y-3">
              <p className="text-xs font-bold text-slate-500 uppercase">KI-Feedback geben:</p>
              
              {!item.feedback ? (
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'ignored';
                    setErledigteItems(newItems);
                    alert('Feedback gesendet: KI lernt, diese Themen zukünftig zu ignorieren.');
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    <ThumbsDown className="w-3 h-3 mr-1.5" /> Nicht wichtig!
                  </button>
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'wrong_interpretation';
                    setErledigteItems(newItems);
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    <MessageSquare className="w-3 h-3 mr-1.5" /> Falsche Interpretation
                  </button>
                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'bad_action';
                    setErledigteItems(newItems);
                  }} className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold rounded flex items-center transition-colors">
                    <Edit3 className="w-3 h-3 mr-1.5" /> Aktionsbutton inadäquat
                  </button>
                </div>
              ) : item.feedback === 'wrong_interpretation' ? (
                <div className="space-y-2">
                  <textarea 
                    placeholder="Verbesserungsvorschlag für die KI-Interpretation..." 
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
                      alert('Feedback gespeichert!');
                    }} className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded">Speichern</button>
                    <button onClick={() => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = undefined;
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded">Abbrechen</button>
                  </div>
                </div>
              ) : item.feedback === 'bad_action' ? (
                <div className="space-y-2">
                  <input 
                    type="text" 
                    placeholder="Name Button (z.B. Rechnung erstellen)" 
                    className="w-full text-sm p-2 border border-slate-200 rounded-lg focus:outline-indigo-500" 
                  />
                  <textarea 
                    placeholder="KI Aktion (Beschreibung) - was soll die KI tun?" 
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
                      alert('Aktion gelernt! KI wird diesen Button in Zukunft vorschlagen.');
                    }} className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded">Speichern</button>
                    <button onClick={() => {
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = undefined;
                      setErledigteItems(newItems);
                    }} className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded">Abbrechen</button>
                  </div>
                </div>
              ) : (
                <span className="text-xs font-medium text-emerald-600">Feedback übermittelt. Danke!</span>
              )}
            </div>
          </div>
        ))}
`;

code = code.replace(anchor, erledigtContent + anchor);

fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
