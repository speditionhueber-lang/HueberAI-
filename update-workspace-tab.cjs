const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add import
const importOld = "import { AIAssistantWidget } from './components/AIAssistantWidget';";
const importNew = "import { AIAssistantWidget } from './components/AIAssistantWidget';\nimport { BrainEvolutionWidget } from './components/BrainEvolutionWidget';";
code = code.replace(importOld, importNew);

// Add to WorkspaceTab component (non-mobile view)
const renderOld = `      {/* Left: KI Vorschläge (AIAssistantWidget) */}
      <div className="flex-1 shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">`;

const renderNew = `      <div className="w-full shrink-0">
        <BrainEvolutionWidget />
      </div>
      <div className="flex-1 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 overflow-hidden relative min-h-0">
      {/* Left: KI Vorschläge (AIAssistantWidget) */}
      <div className="flex-1 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">`;

// Wait, the flex container for WorkspaceTab is:
// <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 overflow-hidden relative">

// I need to change that container to allow stacking vertically first.
const tabStartOld = `  // Always show both AI components, side by side.
  return (
    <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 overflow-hidden relative">
      
      {/* Left: KI Vorschläge (AIAssistantWidget) */}
      <div className="flex-1 shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">
        <AIAssistantWidget`;

const tabStartNew = `  // Always show both AI components, side by side.
  return (
    <div className="h-full flex flex-col space-y-4 overflow-hidden relative">
      <div className="shrink-0 w-full">
         <BrainEvolutionWidget />
      </div>
      
      <div className="flex-1 min-h-0 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
      {/* Left: KI Vorschläge (AIAssistantWidget) */}
      <div className="flex-1 shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">
        <AIAssistantWidget`;

code = code.replace(tabStartOld, tabStartNew);

// And close the new inner flex container before the end of WorkspaceTab
const tabEndOld = `      <div className="flex-1 shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">
        <WorkspaceAIChat onExitMobileAIMode={onExitMobileAIMode} />
      </div>
    </div>
  );
}`;

const tabEndNew = `      <div className="flex-1 shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10">
        <WorkspaceAIChat onExitMobileAIMode={onExitMobileAIMode} />
      </div>
      </div>
    </div>
  );
}`;
code = code.replace(tabEndOld, tabEndNew);

fs.writeFileSync('src/App.tsx', code);
