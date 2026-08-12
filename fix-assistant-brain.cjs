const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

// Add import
code = code.replace(
  "import { getAiData, updateAiData } from '@/src/lib/aiData';",
  "import { getAiData, updateAiData } from '@/src/lib/aiData';\nimport { emitBrainKnowledge } from '@/src/lib/useCompanyBrain';"
);

// Add to the 'ignored' feedback
code = code.replace(
  "alert('Feedback gesendet: KI lernt, diese Themen zukünftig zu ignorieren.');",
  "emitBrainKnowledge(`Der Benutzer hat folgendes Thema als unwichtig bewertet: ${item.originalItem?.subject || ''}`, 20);\n                    alert('Feedback gesendet: KI lernt, diese Themen zukünftig zu ignorieren.');"
);

// Add to the 'learned' feedback
const learnReplaceOld = `                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'learned';
                    setErledigteItems(newItems);
                    alert('Feedback gesendet: KI wird dieses Muster für ähnliche Kunden anwenden.');
                  }} className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded flex items-center transition-colors">
                    <Brain className="w-3 h-3 mr-1.5" /> Muster lernen!
                  </button>`;

const learnReplaceNew = `                  <button onClick={() => {
                    const newItems = [...erledigteItems];
                    newItems[idx].feedback = 'learned';
                    setErledigteItems(newItems);
                    emitBrainKnowledge(\`Der Benutzer hat folgendes Muster bestätigt: \${item.originalItem?.subject || ''} (Aktion: \${item.actionLabel})\`, 30);
                    alert('Feedback gesendet: KI wird dieses Muster für ähnliche Kunden anwenden.');
                  }} className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded flex items-center transition-colors">
                    <Brain className="w-3 h-3 mr-1.5" /> Muster lernen!
                  </button>`;
                  
code = code.replace(learnReplaceOld, learnReplaceNew);


fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
