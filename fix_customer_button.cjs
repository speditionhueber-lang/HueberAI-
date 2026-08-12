const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const toggleButton = `
                    <button
                      type="button"
                      onClick={() => setShowMobileCustomerSelect(true)}
                      className="md:hidden flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                      title="Kunde wechseln"
                    >
                      <User className="w-3.5 h-3.5 text-slate-600" />
                      <span>Wechseln</span>
                    </button>
`;

if (!code.includes('setShowMobileCustomerSelect(true)')) {
  code = code.replace(
    '                    {activeCustomer.kundenNummer && (',
    toggleButton + '                    {activeCustomer.kundenNummer && ('
  );
}

fs.writeFileSync('src/App.tsx', code);
console.log("Toggle button added");
