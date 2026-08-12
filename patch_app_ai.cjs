const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Insert import
if (!code.includes('AIAssistantWidget')) {
    code = code.replace(/import \{ MailKalenderTab \} from '@\/src\/components\/MailKalenderTab';/, 
    "import { MailKalenderTab } from '@/src/components/MailKalenderTab';\nimport { AIAssistantWidget } from '@/src/components/AIAssistantWidget';");
}

// Replace empty state
const emptyStateStr = `<div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400 space-y-2">
            <Users className="w-12 h-12 text-slate-300" />
            <p className="text-sm font-semibold">Kein Kunde ausgewählt</p>
            <p className="text-xs">Wähle links einen Kunden aus oder lege einen neuen an, um Rechnungsdaten und logistische Details einzusehen.</p>
          </div>`;

const newStr = `<AIAssistantWidget />`;

if (code.includes(emptyStateStr)) {
    code = code.replace(emptyStateStr, newStr);
    fs.writeFileSync('src/App.tsx', code);
    console.log("Successfully replaced empty state.");
} else {
    console.log("Could not find empty state string.");
}
