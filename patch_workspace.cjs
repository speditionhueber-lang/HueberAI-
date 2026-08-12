const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const importStatement = `import { WorkspaceAIChat } from './components/WorkspaceAIChat';\n`;
if (!code.includes('WorkspaceAIChat')) {
    code = code.replace(/import \{ AIAssistantWidget \} from '\.\/components\/AIAssistantWidget';/, `import { AIAssistantWidget } from './components/AIAssistantWidget';\n${importStatement}`);
}

const oldWorkspace = `function WorkspaceTab({ onProfileExtracted }: { onProfileExtracted: (cust: Customer) => void }) {
  const { addCustomer } = useCustomer();
  const [folders, setFolders] = useState<MockDriveFolder[]>([]);`;

const newWorkspace = `function WorkspaceTab({ onProfileExtracted }: { onProfileExtracted: (cust: Customer) => void }) {
  const { addCustomer } = useCustomer();
  const [folders, setFolders] = useState<MockDriveFolder[]>([]);
  const [showAiSuggestions, setShowAiSuggestions] = useState(false);
  const [showAiChat, setShowAiChat] = useState(true);`;

code = code.replace(oldWorkspace, newWorkspace);

const oldReturn = `  return (
    <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden">
      
      {/* File Explorer (Left) */}
      <div className="w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">`;

const newReturn = `  return (
    <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 overflow-hidden relative">
      
      {/* Left Sidebar: KI Vorschläge */}
      {showAiSuggestions && (
         <div className="w-full md:w-[350px] shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10 transition-all duration-300">
             <div className="absolute top-4 right-4 z-20">
                <button onClick={() => setShowAiSuggestions(false)} className="bg-white/80 backdrop-blur border border-slate-200 p-1.5 rounded-md hover:bg-slate-100 shadow-sm text-slate-500">
                   <ChevronLeft className="w-4 h-4" />
                </button>
             </div>
            <AIAssistantWidget />
         </div>
      )}

      {/* Toggle Left Button (if hidden) */}
      {!showAiSuggestions && (
        <button onClick={() => setShowAiSuggestions(true)} className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 bg-white border border-slate-200 p-1.5 rounded-r-xl shadow-md z-10 hover:bg-slate-50 items-center justify-center border-l-0">
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </button>
      )}

      {/* Middle: Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4 overflow-hidden relative min-w-0">
      
      {/* File Explorer (Left) */}
      <div className="w-full lg:w-[280px] shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">`;

code = code.replace(oldReturn, newReturn);

const oldExtractRight = `      {/* Workspace Audio & Extraction (Right) */}
      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">`;

const newExtractRight = `      {/* Workspace Audio & Extraction (Right) */}
      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">`;

code = code.replace(oldExtractRight, newExtractRight);

const oldEnd = `      </div>

    </div>
  );
}`;

const newEnd = `      </div>
      
      </div>

      {/* Right Sidebar: AI Chat */}
      {showAiChat && (
         <div className="w-full md:w-[350px] shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10 transition-all duration-300">
            <WorkspaceAIChat onClose={() => setShowAiChat(false)} />
         </div>
      )}

      {/* Toggle Right Button (if hidden) */}
      {!showAiChat && (
        <button onClick={() => setShowAiChat(true)} className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-slate-200 p-1.5 rounded-l-xl shadow-md z-10 hover:bg-slate-50 items-center justify-center border-r-0">
          <ChevronLeft className="w-4 h-4 text-slate-500" />
        </button>
      )}

    </div>
  );
}`;

code = code.replace(oldEnd, newEnd);
fs.writeFileSync('src/App.tsx', code);
