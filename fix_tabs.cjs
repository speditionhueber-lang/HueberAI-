const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix DispositionTab left panel
code = code.replace(
  '<div className={`w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${activeInv ? "hidden md:flex" : "flex"}`}>',
  '<div className={`w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${currentCustomer ? "hidden md:flex" : "flex"}`}>'
);

// Fix DispositionTab right panel
code = code.replace(
  '      {/* Preview panel (Right) */}\n      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '      {/* Preview panel (Right) */}\n      <div className={`flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${!currentCustomer ? "hidden md:flex" : "flex"}`}>'
);

// Add back button to DispositionTab header
const dispHeaderTarget = `<div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">`;
                
const dispHeaderReplacement = `<div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start bg-slate-50/50 gap-4 md:gap-0 shrink-0">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setCurrentCustomer(null)} 
                  className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-800"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-right rotate-180"><path d="m9 18 6-6-6-6"/></svg>
                </button>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">`;
                  
code = code.replace(dispHeaderTarget, dispHeaderReplacement);

const dispHeaderEndTarget = `</p>
              </div>
              {/* Status Action buttons */}
              <div className="flex items-center space-x-3">`;

const dispHeaderEndReplacement = `</p>
              </div>
              </div>
              {/* Status Action buttons */}
              <div className="flex flex-wrap items-center gap-2">`;

code = code.replace(dispHeaderEndTarget, dispHeaderEndReplacement);


// Now let's fix FinanzenTab left panel
code = code.replace(
  '      {/* Invoices List */}\n      <div className="w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '      {/* Invoices List */}\n      <div className={`w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${activeInv ? "hidden md:flex" : "flex"}`}>'
);

// We should also replace the remaining `overflow-hidden` if any on left panels.
// Like MitarbeiterTab left panel:
code = code.replace(
  '      {/* Mitarbeiter List Panel (Left) */}\n      <div className="w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '      {/* Mitarbeiter List Panel (Left) */}\n      <div className={`w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${activeMitarbeiter ? "hidden md:flex" : "flex"}`}>'
);
// MitarbeiterTab right panel:
code = code.replace(
  '      {/* Profile Detail Panel (Right) */}\n      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">',
  '      {/* Profile Detail Panel (Right) */}\n      <div className={`flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${!activeMitarbeiter ? "hidden md:flex" : "flex"}`}>'
);

const mitarbeiterHeaderTarget = `<div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
              <div className="flex items-center space-x-4">`;

const mitarbeiterHeaderReplacement = `<div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start bg-slate-50/50 gap-4 md:gap-0 shrink-0">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setActiveMitarbeiter(null)} 
                  className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-800"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-right rotate-180"><path d="m9 18 6-6-6-6"/></svg>
                </button>
                <div className="flex items-center space-x-4">`;

code = code.replace(mitarbeiterHeaderTarget, mitarbeiterHeaderReplacement);

const mitarbeiterHeaderEndTarget = `</div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsEditModalOpen(true)}`;

const mitarbeiterHeaderEndReplacement = `</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIsEditModalOpen(true)}`;
                  
code = code.replace(mitarbeiterHeaderEndTarget, mitarbeiterHeaderEndReplacement);

fs.writeFileSync('src/App.tsx', code);
