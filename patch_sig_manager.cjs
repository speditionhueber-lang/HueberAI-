const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target = `      <GlobalDeleteDialog`;

const signatureManagerUI = `      {/* Signature Manager Modal */}
      {showSignatureManager && (
        <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex overflow-hidden h-[80vh]">
            <div className="w-1/3 bg-slate-50 border-r border-slate-200 flex flex-col">
              <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Signaturen</h3>
                <button onClick={() => setEditingSignature({ id: 'sig-' + Date.now(), name: 'Neue Signatur', content: '' })} className="p-1 text-blue-600 hover:bg-blue-100 rounded">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {signatures.length === 0 ? (
                  <div className="text-center p-4 text-sm text-slate-400">Keine Signaturen vorhanden.</div>
                ) : (
                  signatures.map(sig => (
                    <div 
                      key={sig.id} 
                      onClick={() => setEditingSignature(sig)}
                      className={\`p-3 rounded-lg cursor-pointer flex justify-between items-center transition-colors \${editingSignature?.id === sig.id ? 'bg-blue-100 text-blue-800' : 'hover:bg-slate-200 text-slate-700'}\`}
                    >
                      <span className="font-medium truncate text-sm">{sig.name}</span>
                      <button onClick={(e) => { e.stopPropagation(); setSignatures(prev => prev.filter(s => s.id !== sig.id)); if(editingSignature?.id === sig.id) setEditingSignature(null); if(selectedSignatureId === sig.id) setSelectedSignatureId(''); }} className="text-red-500 hover:text-red-700 p-1 opacity-0 hover:opacity-100 group-hover:opacity-100 transition-opacity">✕</button>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="w-2/3 flex flex-col">
              <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">{editingSignature ? 'Signatur bearbeiten' : 'Signatur auswählen'}</h3>
                <button onClick={() => { setShowSignatureManager(false); setEditingSignature(null); }} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
              {editingSignature ? (
                <div className="p-6 flex-1 flex flex-col overflow-y-auto">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Name der Signatur:</label>
                  <input 
                    type="text" 
                    value={editingSignature.name} 
                    onChange={e => setEditingSignature({ ...editingSignature, name: e.target.value })} 
                    className="w-full p-2 mb-4 border border-slate-200 rounded-lg text-sm focus:outline-blue-500" 
                  />
                  <label className="block text-xs font-bold text-slate-500 mb-1">Inhalt:</label>
                  <div className="flex-1 border border-slate-200 rounded-lg overflow-hidden flex flex-col min-h-[300px]">
                    <ReactQuill 
                      theme="snow" 
                      value={editingSignature.content} 
                      onChange={content => setEditingSignature({ ...editingSignature, content })} 
                      className="flex-1 flex flex-col bg-white h-full"
                      modules={{
                        toolbar: [
                          [{ 'font': [] }],
                          [{ 'size': ['small', false, 'large', 'huge'] }],
                          ['bold', 'italic', 'underline', 'strike'],
                          [{ 'color': [] }, { 'background': [] }],
                          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                          ['image', 'link'],
                          ['clean']
                        ]
                      }}
                    />
                  </div>
                  <div className="mt-4 flex justify-end space-x-2">
                    <button onClick={() => setEditingSignature(null)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg">Abbrechen</button>
                    <button onClick={() => {
                      setSignatures(prev => {
                        const exists = prev.find(s => s.id === editingSignature.id);
                        if (exists) return prev.map(s => s.id === editingSignature.id ? editingSignature : s);
                        return [...prev, editingSignature];
                      });
                      if(!selectedSignatureId) setSelectedSignatureId(editingSignature.id);
                      setEditingSignature(null);
                    }} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg">Speichern</button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
                  Wählen Sie links eine Signatur aus oder erstellen Sie eine neue.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <GlobalDeleteDialog`;

code = code.replace(target, signatureManagerUI);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
