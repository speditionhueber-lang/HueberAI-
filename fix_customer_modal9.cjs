const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
let lines = code.split('\n');

// Find the line with <AIAssistantWidget /> inside KundenTab
let startIdx = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('<AIAssistantWidget />') && i > 2000 && i < 3000) {
    startIdx = i;
    break;
  }
}

let endIdx = -1;
for (let i = startIdx; i < lines.length; i++) {
  if (lines[i].includes('function RechnerTab()')) {
    endIdx = i;
    break;
  }
}

if (startIdx !== -1 && endIdx !== -1) {
  const replacement = `          <AIAssistantWidget />
        )}
      </div>

      {/* Mobile Customer Select Modal */}
      <AnimatePresence>
        {showMobileCustomerSelect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm md:hidden"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col h-[80vh]"
            >
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-800 text-lg">Kunden wechseln</h3>
                <button
                  onClick={() => setShowMobileCustomerSelect(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input 
                    type="text" 
                    placeholder="Kunde suchen..." 
                    value={searchQuery || ''}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:outline-indigo-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2">
                {loading ? (
                  <div className="p-8 text-center text-slate-400 text-sm">Lade Kunden...</div>
                ) : customers.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-sm">Keine Kunden gefunden</div>
                ) : (
                  customers.map((c) => {
                    const isActive = activeCustomer?.id === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          onSelect(c);
                          setShowMobileCustomerSelect(false);
                        }}
                        className={\`cursor-pointer p-3 rounded-xl mb-1 flex items-center space-x-3 transition-all \${isActive ? 'bg-indigo-50 border border-indigo-100' : 'hover:bg-slate-50 border border-transparent'}\`}
                      >
                        {c.avatarUrl ? (
                          <img src={c.avatarUrl} alt={c.name} className="w-10 h-10 rounded-full border border-slate-100 shadow-sm" />
                        ) : (
                          <div className={\`w-10 h-10 rounded-full flex items-center justify-center shadow-sm shrink-0 \${isActive ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-700'} font-bold text-sm\`}>
                            {c.name ? c.name.charAt(0).toUpperCase() : 'K'}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className={\`font-bold text-sm truncate \${isActive ? 'text-indigo-900' : 'text-slate-800'}\`}>{c.name}</h4>
                          <p className="text-xs text-slate-500 truncate">{c.email || c.phone || 'Keine Kontaktdaten'}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -----------------------------------------------------------------
// TAB 2: VOLUMENRECHNER
// -----------------------------------------------------------------
function RechnerTab() {`;
  lines.splice(startIdx, endIdx - startIdx + 1, replacement);
  fs.writeFileSync('src/App.tsx', lines.join('\n'));
  console.log("Successfully replaced the end of KundenTab.");
} else {
  console.log("Could not find start or end idx", startIdx, endIdx);
}
