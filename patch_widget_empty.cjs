const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const emptyAnfragen = `{activeTab === 'anfragen' && anfragen.length === 0 && !isLoading && (
          <div className="p-8 text-center text-slate-500">
            <Inbox className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Keine neuen Kundenanfragen vorhanden.</p>
          </div>
        )}`;

const emptyWichtig = `{activeTab === 'wichtig' && wichtig.length === 0 && !isLoading && (
          <div className="p-8 text-center text-slate-500">
            <AlertCircle className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Keine wichtigen Nachrichten vorhanden.</p>
          </div>
        )}`;

if (!code.includes('Keine neuen Kundenanfragen vorhanden')) {
   code = code.replace(
     /\{activeTab === 'anfragen' && anfragen\.map/,
     emptyAnfragen + '\n        {activeTab === \'anfragen\' && anfragen.map'
   );
   
   code = code.replace(
     /\{activeTab === 'wichtig' && wichtig\.map/,
     emptyWichtig + '\n        {activeTab === \'wichtig\' && wichtig.map'
   );
   
   fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
}
