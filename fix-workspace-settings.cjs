const fs = require('fs');
let code = fs.readFileSync('src/components/WorkspaceAIChat.tsx', 'utf8');

const importsOld = "import { Brain } from 'lucide-react';";
const importsNew = "import { Brain, Settings2, X } from 'lucide-react';";
code = code.replace(importsOld, importsNew);

const hookOld = "const { brain, addKnowledge } = useCompanyBrain();";
const hookNew = "const { brain } = useCompanyBrain();\n  const [showAutonomy, setShowAutonomy] = React.useState(false);";
code = code.replace(hookOld, hookNew);

const brainBadgeOld = `<div className="flex items-center space-x-1.5 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full text-xs font-bold border border-indigo-100">
              <Brain className="w-4 h-4" />
              <span>KI-Unternehmens-Identität: Level {brain.level}</span>
            </div>`;

const brainBadgeNew = `<button onClick={() => setShowAutonomy(true)} className="flex items-center space-x-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-full text-xs font-bold border border-indigo-100 transition-colors">
              <Brain className="w-4 h-4" />
              <span>KI-Unternehmens-Identität: Level {brain.level}</span>
              <Settings2 className="w-3.5 h-3.5 ml-1 opacity-50" />
            </button>`;
code = code.replace(brainBadgeOld, brainBadgeNew);

const renderOld = `return (
    <div className="flex flex-col h-full bg-white relative">`;

const renderNew = `return (
    <div className="flex flex-col h-full bg-white relative">
      {showAutonomy && (
        <div className="absolute inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-lg flex items-center"><Settings2 className="w-5 h-5 mr-2 text-indigo-600"/> KI-Autonomie Level</h3>
              <button onClick={() => setShowAutonomy(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6 max-h-[60vh]">
              <p className="text-sm text-slate-600 leading-relaxed">
                Konfigurieren Sie hier, wie viel Handlungsspielraum die KI in verschiedenen Unternehmensbereichen hat. 
                Mit steigendem Level lernt das System und kann autonomere Entscheidungen treffen.
              </p>
              
              <div className="space-y-4">
                {[
                  { id: 'emails', label: 'E-Mail Kategorisierung', desc: 'Sortiert und beantwortet Standardanfragen' },
                  { id: 'calendar', label: 'Kalender & Termine', desc: 'Schlägt Termine vor und trägt sie ein' },
                  { id: 'offers', label: 'Angebotsentwürfe', desc: 'Kalkuliert erste Orientierungsangebote' },
                  { id: 'pricing', label: 'Preisgestaltung (Rabatte)', desc: 'Entscheidet über Nachlässe und Konditionen' },
                  { id: 'finance', label: 'Finanzielle Entscheidungen', desc: 'Überweisungen und Mahnwesen' }
                ].map(setting => (
                  <div key={setting.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 flex flex-col space-y-3">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{setting.label}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{setting.desc}</p>
                    </div>
                    <select 
                      value={brain.autonomy[setting.id as keyof typeof brain.autonomy]}
                      onChange={(e) => {
                         const current = JSON.parse(localStorage.getItem('company_brain') || '{}');
                         current.autonomy = { ...(current.autonomy || {}), [setting.id]: e.target.value };
                         localStorage.setItem('company_brain', JSON.stringify(current));
                         window.dispatchEvent(new CustomEvent('brain_updated', { detail: current }));
                      }}
                      className="w-full text-sm border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2"
                    >
                      <option value="A_INFORM">Stufe A: Nur informieren (KI liest mit)</option>
                      <option value="B_RECOMMEND">Stufe B: Empfehlung abgeben (KI macht Vorschlag)</option>
                      <option value="C_CONFIRM">Stufe C: Bestätigung (KI bereitet vor, wartet auf Klick)</option>
                      <option value="D_AUTO_LIMITS">Stufe D: Automatisch mit Limit (KI handelt bei Standards)</option>
                      <option value="E_AUTONOMOUS">Stufe E: Autonom (KI handelt vollständig selbst)</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}`;
code = code.replace(renderOld, renderNew);

// We need to also add the decision memory stringification to the prompt.
const promptOld = "brain: brain.knowledgeBase";
const promptNew = "brain: brain.knowledgeBase,\n          decisions: brain.decisionMemory";
code = code.replace(promptOld, promptNew);


fs.writeFileSync('src/components/WorkspaceAIChat.tsx', code);
