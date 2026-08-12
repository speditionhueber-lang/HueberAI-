const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const oldUI = `              <div className="flex-1 min-h-[250px]">
                <label className="block text-xs font-bold text-slate-500 mb-1">Nachricht:</label>
                <textarea value={composeBody} onChange={e => setComposeBody(e.target.value)} className="w-full h-64 p-3 border border-slate-200 rounded-lg text-sm focus:outline-blue-500 resize-none" placeholder="Schreiben Sie Ihre Nachricht hier..." />
                
                {/* Attachments Section */}`;

const newUI = `              <div className="flex-1 min-h-[300px] flex flex-col">
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-xs font-bold text-slate-500">Nachricht:</label>
                  <div className="flex items-center space-x-2">
                    <label className="text-xs font-semibold text-slate-500">Signatur:</label>
                    <select 
                      value={selectedSignatureId} 
                      onChange={e => setSelectedSignatureId(e.target.value)} 
                      className="text-xs p-1 border border-slate-200 rounded focus:outline-blue-500"
                    >
                      <option value="">Keine Signatur</option>
                      {signatures.map(sig => (
                        <option key={sig.id} value={sig.id}>{sig.name}</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => setShowSignatureManager(true)}
                      className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      Bearbeiten
                    </button>
                  </div>
                </div>
                <div className="flex-1 border border-slate-200 rounded-lg overflow-hidden flex flex-col">
                  <ReactQuill 
                    theme="snow" 
                    value={composeBody} 
                    onChange={setComposeBody} 
                    className="flex-1 flex flex-col h-full bg-white"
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
                
                {/* Attachments Section */}`;

code = code.replace(oldUI, newUI);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
