const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Need to update the early return
const returnRegex = /return \([\s\S]*?<div className="flex flex-col md:flex-row h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">/;

const newReturn = `
  if (mobileAIMode) {
    return (
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">
        <WorkspaceTab 
          onProfileExtracted={(cust) => {
            handleSelectCustomer(cust);
            setMobileAIMode(false);
            setActiveTab('kunden');
          }}
          isMobileAIMode={true}
          onExitMobileAIMode={() => setMobileAIMode(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">`;

code = code.replace(returnRegex, newReturn);

fs.writeFileSync('src/App.tsx', code);
