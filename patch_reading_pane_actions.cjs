const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target = `                      </div>
                    </div>
                  </div>
                  <div className="flex-1 p-6 overflow-y-auto">`;

const replacement = `                      </div>
                    </div>
                    <div className="mt-6 flex items-center space-x-2">
                      <button onClick={() => openCompose('reply', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Reply className="w-4 h-4" />
                        <span>Antworten</span>
                      </button>
                      <button onClick={() => openCompose('forward', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Forward className="w-4 h-4" />
                        <span>Weiterleiten</span>
                      </button>
                      <div className="flex-1"></div>
                      <button onClick={() => setDeleteEmailId(selectedEmail.id)} className="flex items-center space-x-2 px-4 py-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg text-sm font-semibold transition-colors">
                        <Trash2 className="w-4 h-4" />
                        <span>Löschen</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 p-6 overflow-y-auto">`;

code = code.replace(target, replacement);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
