const fs = require('fs');
let code = fs.readFileSync('src/components/DokumenteTab.tsx', 'utf8');

code = code.replace(
  '<div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden">',
  '<div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden relative">'
);

code = code.replace(
  '<div className="w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '<div className={`w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${activeCustomer ? "hidden md:flex" : "flex"}`}>'
);

code = code.replace(
  '<div className="p-4 border-b border-slate-100 space-y-3">',
  '<div className="p-4 border-b border-slate-100 space-y-3 shrink-0">'
);

code = code.replace(
  '<div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '<div className={`flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${!activeCustomer ? "hidden md:flex" : "flex"}`}>'
);

const headerTarget = `<div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">`;
const headerReplacement = `<div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setActiveCustomer(null)}
              className="md:hidden p-1 -ml-1 text-slate-400 hover:text-slate-800"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-right rotate-180"><path d="m9 18 6-6-6-6"/></svg>
            </button>`;

code = code.replace(headerTarget, headerReplacement);

const headerEndTarget = `<button 
              onClick={() => setShowUpload(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-colors shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span>Hochladen</span>
            </button>
          </div>`;
          
const headerEndReplacement = `</div>
          <button 
              onClick={() => setShowUpload(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-colors shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Hochladen</span>
            </button>
          </div>`;
          
code = code.replace(headerEndTarget, headerEndReplacement);
          
fs.writeFileSync('src/components/DokumenteTab.tsx', code);
