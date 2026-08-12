const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const tabsBlock = `<button 
              onClick={() => setActiveTab('wichtig')}
              className={\`px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all \${activeTab === 'wichtig' ? 'bg-red-50 text-red-700 shadow-sm border border-red-200' : 'text-slate-500 hover:bg-slate-100 border border-transparent'}\`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Wichtig ({wichtig.length})</span>
            </button>`;

const newTabsBlock = tabsBlock + `
            <button 
              onClick={() => setActiveTab('erledigt')}
              className={\`px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-all \${activeTab === 'erledigt' ? 'bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-200' : 'text-slate-500 hover:bg-slate-100 border border-transparent'}\`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>Erledigt ({erledigteItems.length})</span>
            </button>`;

code = code.replace(tabsBlock, newTabsBlock);

fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
