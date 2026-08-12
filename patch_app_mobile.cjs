const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('mobileAIMode')) {
  // 1. Add state to DashboardLayout
  code = code.replace(
    /const \[activeTab, setActiveTab\] = useState/,
    `const [mobileAIMode, setMobileAIMode] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [activeTab, setActiveTab] = useState`
  );

  // 2. Hide sidebar and header if mobileAIMode is true
  code = code.replace(
    /<div className="flex h-screen bg-slate-50 overflow-hidden">/,
    `{mobileAIMode && (
        <div className="h-[100dvh] w-full bg-slate-50 flex flex-col">
          <WorkspaceTab onProfileExtracted={(cust) => {
            handleSelectCustomer(cust);
            setActiveTab('kunden');
          }} isMobileAIMode={true} onExitMobileAIMode={() => setMobileAIMode(false)} />
        </div>
      )}
      {!mobileAIMode && (
      <div className="flex h-screen bg-slate-50 overflow-hidden">`
  );

  code = code.replace(
    /        {showAddCustomerModal && \(/,
    `      )}
        {showAddCustomerModal && (`
  );

  // 3. Update WorkspaceTab signature and implementation
  code = code.replace(
    /function WorkspaceTab\(\{ onProfileExtracted \}: \{ onProfileExtracted: \(cust: Customer\) => void \}\) \{/,
    `function WorkspaceTab({ onProfileExtracted, isMobileAIMode, onExitMobileAIMode }: { onProfileExtracted: (cust: Customer) => void, isMobileAIMode?: boolean, onExitMobileAIMode?: () => void }) {
  const [activeMobileView, setActiveMobileView] = useState<'chat' | 'assistant'>('chat');

  if (isMobileAIMode) {
    return (
      <div className="h-full w-full flex flex-col bg-slate-50 relative">
        <div className="p-3 flex justify-center bg-white border-b border-slate-200 shrink-0">
           <div className="flex bg-slate-100 rounded-lg p-1 w-full max-w-sm">
              <button onClick={() => setActiveMobileView('chat')} className={\`flex-1 text-sm py-2 font-bold rounded-md transition-all \${activeMobileView === 'chat' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500'}\`}>KI Workspace Chat</button>
              <button onClick={() => setActiveMobileView('assistant')} className={\`flex-1 text-sm py-2 font-bold rounded-md transition-all \${activeMobileView === 'assistant' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500'}\`}>KI-Assistent</button>
           </div>
        </div>
        <div className="flex-1 overflow-hidden relative">
           {activeMobileView === 'assistant' && <div className="h-full w-full"><AIAssistantWidget /></div>}
           {activeMobileView === 'chat' && <div className="h-full w-full"><WorkspaceAIChat onExitMobileAIMode={onExitMobileAIMode} /></div>}
        </div>
      </div>
    );
  }
`
  );
  
  // 4. Update standard AI Chat render in WorkspaceTab
  code = code.replace(
    /<WorkspaceAIChat \/>/,
    `<WorkspaceAIChat onExitMobileAIMode={onExitMobileAIMode} />`
  );
  
  fs.writeFileSync('src/App.tsx', code);
}
