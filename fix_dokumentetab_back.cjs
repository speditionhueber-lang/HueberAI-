const fs = require('fs');
let code = fs.readFileSync('src/components/DokumenteTab.tsx', 'utf8');

if (!code.includes('<ChevronLeft className="w-4 h-4 mr-1" />')) {
  code = code.replace(
    '<h2 className="font-bold text-lg text-slate-800">Dokumente: {activeCustomer.name}</h2>',
    `<button 
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setTimeout(() => setActiveCustomer(null as any), 150);
      }}
      className="md:hidden mr-2 p-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded transition-colors"
    >
      <ChevronLeft className="w-4 h-4" />
    </button>
    <h2 className="font-bold text-lg text-slate-800">Dokumente: {activeCustomer.name}</h2>`
  );
  
  if (!code.includes('ChevronLeft')) {
    code = code.replace('ExternalLink, RefreshCw, Mail, Trash2 }', 'ExternalLink, RefreshCw, Mail, Trash2, ChevronLeft }');
  }

  fs.writeFileSync('src/components/DokumenteTab.tsx', code);
}
