const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target = `                    <div className="mt-6 flex items-center space-x-2">
                      <button onClick={() => openCompose('reply', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Reply className="w-4 h-4" />
                        <span>Antworten</span>
                      </button>
                      <button onClick={() => openCompose('forward', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Forward className="w-4 h-4" />
                        <span>Weiterleiten</span>
                      </button>`;

const replacement = `                    <div className="mt-6 flex items-center space-x-2">
                      <button onClick={() => openCompose('reply', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Reply className="w-4 h-4" />
                        <span>Antworten</span>
                      </button>
                      <button onClick={() => openCompose('replyAll', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <ReplyAll className="w-4 h-4" />
                        <span>Allen antworten</span>
                      </button>
                      <button onClick={() => openCompose('forward', selectedEmail)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">
                        <Forward className="w-4 h-4" />
                        <span>Weiterleiten</span>
                      </button>`;

code = code.replace(target, replacement);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
