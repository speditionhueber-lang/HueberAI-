const fs = require('fs');
let code = fs.readFileSync('src/components/WorkspaceAIChat.tsx', 'utf8');

if (!code.includes('onExitMobileAIMode')) {
  // Update signature
  code = code.replace(
    /export function WorkspaceAIChat\(\) \{/,
    `import { Mic } from 'lucide-react';\nexport function WorkspaceAIChat({ onExitMobileAIMode }: { onExitMobileAIMode?: () => void }) {`
  );

  // Update input area with mic button
  code = code.replace(
    /<div className="p-3 bg-white border-t border-slate-200 shrink-0">/,
    `<div className="p-3 bg-white border-t border-slate-200 shrink-0 flex items-center space-x-2">`
  );
  
  code = code.replace(
    /<div className="relative flex items-center">/,
    `<div className="relative flex-1 flex items-center">`
  );

  code = code.replace(
    /<\/button>\n\s*<\/div>\n\s*<\/div>/,
    `</button>
        </div>
        <button 
          className="p-3 md:p-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 rounded-xl transition-colors shrink-0 flex items-center justify-center"
          title="Spracheingabe"
        >
          <Mic className="w-6 h-6 md:w-5 md:h-5" />
        </button>
      </div>`
  );
  
  // Add logic to check for "switch_standard_app" action
  code = code.replace(
    /if \(lowerResponse\.includes\('termin'\)/,
    `if (lowerResponse.includes('wechsle zur standard') || lowerResponse.includes('normale ansicht') || lowerResponse.includes('standard app') || lowerResponse.includes('hauptmenü')) {
           actions = [
             { label: 'Zur Standard App wechseln', actionType: 'switch_standard_app' }
           ];
        } else if (lowerResponse.includes('termin')`
  );

  code = code.replace(
    /if \(actionType === 'create_event'\) \{/,
    `if (actionType === 'switch_standard_app') {
        if (onExitMobileAIMode) {
           onExitMobileAIMode();
        } else {
           alert('Standard Ansicht wird geladen...');
        }
     } else if (actionType === 'create_event') {`
  );
  
  fs.writeFileSync('src/components/WorkspaceAIChat.tsx', code);
}
