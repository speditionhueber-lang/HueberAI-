const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
`      {/* Lieferschein Processing Panel (Right) */}
      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">
        {currentCustomer ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Header */}
            <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start bg-slate-50/50 gap-4 md:gap-0 shrink-0">`,
`      {/* Lieferschein Processing Panel (Right) */}
      <div className={\`flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden \${!currentCustomer ? 'hidden md:flex' : 'flex'}\`}>
        {currentCustomer ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Header */}
            <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start bg-slate-50/50 gap-4 md:gap-0 shrink-0">
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setTimeout(() => onSelectCustomer && onSelectCustomer(null as any), 150);
                }}
                className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-800 self-start"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>`
);

fs.writeFileSync('src/App.tsx', code);
