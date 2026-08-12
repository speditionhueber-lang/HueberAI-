const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetState = `  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);`;
const replacementState = `  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [showMobileCustomerSelect, setShowMobileCustomerSelect] = useState(false);`;

code = code.replace(targetState, replacementState);

const targetButton = `                    <button
                      type="button"
                      onClick={() => onEditCustomer && onEditCustomer(activeCustomer)}
                      className="flex items-center space-x-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-900 border border-indigo-500/30 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                      title="Kundendaten & Gebühren bearbeiten"
                    >
                      <Pencil className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Bearbeiten</span>
                    </button>`;

const replacementButton = `                    <button
                      type="button"
                      onClick={() => onEditCustomer && onEditCustomer(activeCustomer)}
                      className="flex items-center space-x-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-900 border border-indigo-500/30 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                      title="Kundendaten & Gebühren bearbeiten"
                    >
                      <Pencil className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Bearbeiten</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMobileCustomerSelect(true)}
                      className="md:hidden flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                    >
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span>Kunden wechseln</span>
                    </button>`;

code = code.replace(targetButton, replacementButton);

const modalContent = `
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
`;

const endTarget = `    </div>
  );
}`;

code = code.replace(endTarget, modalContent + endTarget);

fs.writeFileSync('src/App.tsx', code);
