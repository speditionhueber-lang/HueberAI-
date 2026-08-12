const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const targetFunctionStart = "function WorkspaceTab({ onProfileExtracted }: { onProfileExtracted: (cust: Customer) => void }) {";
const startIndex = code.indexOf(targetFunctionStart);

if (startIndex !== -1) {
    const newWorkspaceTab = `function WorkspaceTab({ onProfileExtracted }: { onProfileExtracted: (cust: Customer) => void }) {
  // Always show both AI components, side by side.
  return (
    <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 overflow-hidden relative">
      
      {/* Left: KI Vorschläge (AIAssistantWidget) */}
      <div className="flex-1 shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">
        <AIAssistantWidget />
      </div>

      {/* Right: AI Chat (WorkspaceAIChat) */}
      <div className="flex-1 shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">
        <WorkspaceAIChat />
      </div>

    </div>
  );
}`;
    
    code = code.substring(0, startIndex) + newWorkspaceTab;
    fs.writeFileSync('src/App.tsx', code);
    console.log('Successfully replaced WorkspaceTab');
} else {
    console.log('Could not find WorkspaceTab');
}
