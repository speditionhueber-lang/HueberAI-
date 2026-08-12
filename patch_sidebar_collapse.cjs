const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

if (!code.includes('isFoldersExpanded')) {
  code = code.replace(
    "const [activeFolder, setActiveFolder] = useState<'inbox' | 'sent' | 'drafts' | 'trash'>('inbox');",
    "const [activeFolder, setActiveFolder] = useState<'inbox' | 'sent' | 'drafts' | 'trash'>('inbox');\n  const [isFoldersExpanded, setIsFoldersExpanded] = useState(true);\n  const [isFiltersExpanded, setIsFiltersExpanded] = useState(true);"
  );
}

const oldFolders = `                <div className="p-2 space-y-1">
                  <button onClick={() => setActiveFolder('inbox')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'inbox' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                    <div className="flex items-center space-x-3"><Inbox className="w-4 h-4" /><span>Posteingang</span></div>
                    {emails.filter(e => e.folder === 'inbox' && !e.isRead).length > 0 && (
                      <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{emails.filter(e => e.folder === 'inbox' && !e.isRead).length}</span>
                    )}
                  </button>
                  <button onClick={() => setActiveFolder('sent')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'sent' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                    <div className="flex items-center space-x-3"><Send className="w-4 h-4" /><span>Gesendete</span></div>
                  </button>
                  <button onClick={() => setActiveFolder('drafts')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'drafts' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                    <div className="flex items-center space-x-3"><FileText className="w-4 h-4" /><span>Entwürfe</span></div>
                  </button>
                  <button onClick={() => setActiveFolder('trash')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'trash' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                    <div className="flex items-center space-x-3"><Trash2 className="w-4 h-4" /><span>Papierkorb</span></div>
                  </button>
                </div>`;

const newFolders = `                <div className="p-2 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50" onClick={() => setIsFoldersExpanded(!isFoldersExpanded)}>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-2">Ordner</span>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <svg className={\`w-4 h-4 transition-transform \${isFoldersExpanded ? 'rotate-180' : ''}\`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
                {isFoldersExpanded && (
                  <div className="p-2 space-y-1">
                    <button onClick={() => setActiveFolder('inbox')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'inbox' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                      <div className="flex items-center space-x-3"><Inbox className="w-4 h-4" /><span>Posteingang</span></div>
                      {emails.filter(e => e.folder === 'inbox' && !e.isRead).length > 0 && (
                        <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{emails.filter(e => e.folder === 'inbox' && !e.isRead).length}</span>
                      )}
                    </button>
                    <button onClick={() => setActiveFolder('sent')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'sent' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                      <div className="flex items-center space-x-3"><Send className="w-4 h-4" /><span>Gesendete</span></div>
                    </button>
                    <button onClick={() => setActiveFolder('drafts')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'drafts' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                      <div className="flex items-center space-x-3"><FileText className="w-4 h-4" /><span>Entwürfe</span></div>
                    </button>
                    <button onClick={() => setActiveFolder('trash')} className={\`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors \${activeFolder === 'trash' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}>
                      <div className="flex items-center space-x-3"><Trash2 className="w-4 h-4" /><span>Papierkorb</span></div>
                    </button>
                  </div>
                )}`;

code = code.replace(oldFolders, newFolders);

const oldFilters = `              <div className="p-3 border-b border-slate-100 bg-slate-50 font-bold text-sm text-slate-800 flex flex-col space-y-2">
                <span>{activeFolder === 'inbox' ? 'Posteingang' : activeFolder === 'sent' ? 'Gesendete Elemente' : activeFolder === 'drafts' ? 'Entwürfe' : 'Papierkorb'}</span>
                
                <div className="flex bg-white rounded-md border border-slate-200 p-0.5 mt-2 overflow-x-auto whitespace-nowrap hide-scrollbar scrollbar-hide">
                  {['Alle', 'Wichtig', 'Kundenanfragen', 'Sonstige', 'Junk'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setEmailCategoryFilter(cat as any)}
                      className={\`px-2 py-1 text-[10px] font-bold rounded flex-shrink-0 \${emailCategoryFilter === cat ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}\`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>`;

const newFilters = `              <div className="border-b border-slate-100 bg-slate-50 flex flex-col">
                <div 
                  className="p-3 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
                >
                  <span className="font-bold text-sm text-slate-800">
                    {activeFolder === 'inbox' ? 'Posteingang' : activeFolder === 'sent' ? 'Gesendete Elemente' : activeFolder === 'drafts' ? 'Entwürfe' : 'Papierkorb'}
                  </span>
                  <button className="text-slate-400 hover:text-slate-600">
                    <svg className={\`w-4 h-4 transition-transform \${isFiltersExpanded ? 'rotate-180' : ''}\`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
                {isFiltersExpanded && (
                  <div className="px-3 pb-3">
                    <div className="flex bg-white rounded-md border border-slate-200 p-0.5 overflow-x-auto whitespace-nowrap hide-scrollbar scrollbar-hide">
                      {['Alle', 'Wichtig', 'Kundenanfragen', 'Sonstige', 'Junk'].map(cat => (
                        <button
                          key={cat}
                          onClick={() => setEmailCategoryFilter(cat as any)}
                          className={\`px-2 py-1 text-[10px] font-bold rounded flex-shrink-0 \${emailCategoryFilter === cat ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}\`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>`;

code = code.replace(oldFilters, newFilters);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
