const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Patch FinanzenTab
code = code.replace(
  '<div className="w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '<div className={`w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${activeInv ? "hidden md:flex" : "flex"}`}>'
);

code = code.replace(
  '      {/* Invoice interactive preview (Right) */}\n      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '      {/* Invoice interactive preview (Right) */}\n      <div className={`flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${!activeInv ? "hidden md:flex" : "flex"}`}>'
);

const finanzenHeaderTarget = `<div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
              <div className="space-y-1">
                <h3 className="font-bold text-base text-slate-800">Beleg-Details: {activeInv.id}</h3>`;

const finanzenHeaderReplacement = `<div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start bg-slate-50/50 gap-4 md:gap-0 shrink-0">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setActiveInv(null)} 
                  className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-800"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-right rotate-180"><path d="m9 18 6-6-6-6"/></svg>
                </button>
                <div className="space-y-1">
                  <h3 className="font-bold text-base text-slate-800">Beleg-Details: {activeInv.id}</h3>`;

code = code.replace(finanzenHeaderTarget, finanzenHeaderReplacement);

// We added an extra div around space-y-1, so we need to close it.
const finanzenHeaderEndTarget = `</div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleStornoRechnung(activeInv)}`;
                  
const finanzenHeaderEndReplacement = `</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleStornoRechnung(activeInv)}`;

code = code.replace(finanzenHeaderEndTarget, finanzenHeaderEndReplacement);

fs.writeFileSync('src/App.tsx', code);
