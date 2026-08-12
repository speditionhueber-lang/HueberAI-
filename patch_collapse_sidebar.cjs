const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// 1. Add state for isSidebarCollapsed and isListCollapsed
if (!code.includes('isSidebarCollapsed')) {
  code = code.replace(
    "const [isFoldersExpanded, setIsFoldersExpanded] = useState(true);",
    "const [isFoldersExpanded, setIsFoldersExpanded] = useState(true);\n  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);\n  const [isListCollapsed, setIsListCollapsed] = useState(false);"
  );
}

// 2. Replace Mail Sidebar rendering
const oldSidebarSection = `            {/* Mail Sidebar */}
            <div className="w-full md:w-64 flex-shrink-0 flex flex-col space-y-4">
              <button 
                onClick={() => openCompose('new')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors flex items-center justify-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Neue E-Mail</span>
              </button>
              
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1">
                <div className="p-3 border-b border-slate-100">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Suchen..." 
                      value={emailSearch || ''}
                      onChange={e => setEmailSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-blue-500"
                    />
                  </div>
                </div>
                <div className="p-2 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50" onClick={() => setIsFoldersExpanded(!isFoldersExpanded)}>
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
                )}
              </div>
            </div>`;

const newSidebarSection = `            {/* Mail Sidebar */}
            <div className={\`flex-shrink-0 flex flex-col space-y-4 transition-all duration-300 \${isSidebarCollapsed ? 'w-full md:w-16' : 'w-full md:w-64'}\`}>
              {isSidebarCollapsed ? (
                <>
                  <button 
                    onClick={() => openCompose('new')}
                    title="Neue E-Mail"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center"
                  >
                    <Plus className="w-5 h-5" />
                  </button>

                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col items-center py-3 space-y-3">
                    <button 
                      onClick={() => setIsSidebarCollapsed(false)}
                      title="Ordner & Menü ausklappen"
                      className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>

                    <div className="w-8 border-b border-slate-200 my-1"></div>

                    {/* Folder Icons with Tooltips & Badges */}
                    <button 
                      onClick={() => setActiveFolder('inbox')}
                      title={\`Posteingang (\${emails.filter(e => e.folder === 'inbox' && !e.isRead).length})\`}
                      className={\`relative p-3 rounded-xl transition-colors flex items-center justify-center \${activeFolder === 'inbox' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}
                    >
                      <Inbox className="w-5 h-5" />
                      {emails.filter(e => e.folder === 'inbox' && !e.isRead).length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                          {emails.filter(e => e.folder === 'inbox' && !e.isRead).length}
                        </span>
                      )}
                    </button>

                    <button 
                      onClick={() => setActiveFolder('sent')}
                      title="Gesendete"
                      className={\`p-3 rounded-xl transition-colors flex items-center justify-center \${activeFolder === 'sent' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}
                    >
                      <Send className="w-5 h-5" />
                    </button>

                    <button 
                      onClick={() => setActiveFolder('drafts')}
                      title="Entwürfe"
                      className={\`p-3 rounded-xl transition-colors flex items-center justify-center \${activeFolder === 'drafts' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}
                    >
                      <FileText className="w-5 h-5" />
                    </button>

                    <button 
                      onClick={() => setActiveFolder('trash')}
                      title="Papierkorb"
                      className={\`p-3 rounded-xl transition-colors flex items-center justify-center \${activeFolder === 'trash' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}\`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => openCompose('new')}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors flex items-center justify-center space-x-2"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Neue E-Mail</span>
                    </button>
                    <button
                      onClick={() => setIsSidebarCollapsed(true)}
                      title="Seitenleiste einklappen"
                      className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors flex items-center justify-center"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1">
                    <div className="p-3 border-b border-slate-100">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Suchen..." 
                          value={emailSearch || ''}
                          onChange={e => setEmailSearch(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-blue-500"
                        />
                      </div>
                    </div>
                    <div className="p-2 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50" onClick={() => setIsFoldersExpanded(!isFoldersExpanded)}>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-2">Ordner</span>
                      <div className="flex items-center space-x-1">
                        <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                          <svg className={\`w-4 h-4 transition-transform \${isFoldersExpanded ? 'rotate-180' : ''}\`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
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
                    )}
                  </div>
                </>
              )}
            </div>`;

code = code.replace(oldSidebarSection, newSidebarSection);

// 3. Update Mail List Column to respect isListCollapsed
const oldMailListHeader = `            {/* Mail List */}
            <div className="w-full md:w-80 flex-shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="border-b border-slate-100 bg-slate-50 flex flex-col">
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
                </div>`;

const newMailListHeader = `            {/* Mail List */}
            {!isListCollapsed && (
              <div className="w-full md:w-80 flex-shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="border-b border-slate-100 bg-slate-50 flex flex-col">
                  <div 
                    className="p-3 flex justify-between items-center bg-slate-50 border-b border-slate-100"
                  >
                    <span className="font-bold text-sm text-slate-800">
                      {activeFolder === 'inbox' ? 'Posteingang' : activeFolder === 'sent' ? 'Gesendete Elemente' : activeFolder === 'drafts' ? 'Entwürfe' : 'Papierkorb'}
                    </span>
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
                        title="Kategorien ausklappen / einklappen"
                        className="p-1 text-slate-400 hover:text-slate-600 rounded"
                      >
                        <svg className={\`w-4 h-4 transition-transform \${isFiltersExpanded ? 'rotate-180' : ''}\`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => setIsListCollapsed(true)}
                        title="Posteingang Liste einklappen (Vollansicht für E-Mail)"
                        className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-200 rounded transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>`;

code = code.replace(oldMailListHeader, newMailListHeader);

// Close the {!isListCollapsed && (...)} div
const oldMailListEnd = `              </div>
            </div>

            {/* Mail Reading Pane */}`;

const newMailListEnd = `              </div>
            )}

            {/* Mail Reading Pane */}`;

code = code.replace(oldMailListEnd, newMailListEnd);

// 4. In Mail Reading Pane, add a button to restore list if isListCollapsed
const oldReaderPaneHeader = `            {/* Mail Reading Pane */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              {selectedEmail ? (
                <>
                  <div className="p-6 border-b border-slate-100">`;

const newReaderPaneHeader = `            {/* Mail Reading Pane */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              {selectedEmail ? (
                <>
                  <div className="p-6 border-b border-slate-100">
                    {isListCollapsed && (
                      <button 
                        onClick={() => setIsListCollapsed(false)}
                        className="mb-4 inline-flex items-center space-x-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-colors border border-blue-200"
                      >
                        <ChevronRight className="w-4 h-4" />
                        <span>E-Mail Liste anzeigen (Ausklappen)</span>
                      </button>
                    )}`;

code = code.replace(oldReaderPaneHeader, newReaderPaneHeader);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
console.log('Patched sidebar collapse successfully');
