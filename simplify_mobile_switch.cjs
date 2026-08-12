const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the Wechseln button with a Zurück button
const oldButton = `                    <button
                      type="button"
                      onClick={() => setShowMobileCustomerSelect(true)}
                      className="md:hidden flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                      title="Kunde wechseln"
                    >
                      <User className="w-3.5 h-3.5 text-slate-600" />
                      <span>Wechseln</span>
                    </button>`;
                    
const newButton = `                    <button
                      type="button"
                      onClick={() => onSelect(null)}
                      className="md:hidden flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                      title="Zurück zur Liste"
                    >
                      <ChevronLeft className="w-3.5 h-3.5 text-slate-600" />
                      <span>Zurück</span>
                    </button>`;

code = code.replace(oldButton, newButton);

// Remove the modal
const modalStart = '{/* Mobile Customer Select Modal */}';
const modalEnd = '</AnimatePresence>';

let lines = code.split('\n');
let startIdx = -1;
let endIdx = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes(modalStart)) {
    startIdx = i;
  }
  if (startIdx !== -1 && lines[i].includes(modalEnd)) {
    endIdx = i;
    break;
  }
}

if (startIdx !== -1 && endIdx !== -1) {
  lines.splice(startIdx, endIdx - startIdx + 1);
  console.log("Removed the modal.");
}

code = lines.join('\n');
fs.writeFileSync('src/App.tsx', code);
