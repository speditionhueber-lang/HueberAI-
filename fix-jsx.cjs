const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const toMove = `      </div>

        {activeTab === 'erledigt' && erledigteItems.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            <CheckCircle className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Noch keine Elemente bearbeitet.</p>
          </div>
        )}`;

const newCode = `
        {activeTab === 'erledigt' && erledigteItems.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            <CheckCircle className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p>Noch keine Elemente bearbeitet.</p>
          </div>
        )}`;

code = code.replace(toMove, newCode);

const toMove2 = `        ))}
      )}

      {showMailModal && (`;

const newCode2 = `        ))}
      </div>
      )}

      {showMailModal && (`;

code = code.replace(toMove2, newCode2);

fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
