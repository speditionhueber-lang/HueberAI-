const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('import { GlobalDeleteDialog }')) {
  code = code.replace(
    'import { logoBase64 } from \'@/src/lib/logo-data\';\nimport logo2 from \'@/src/LOgo2.png\';',
    'import { logoBase64 } from \'@/src/lib/logo-data\';\nimport logo2 from \'@/src/LOgo2.png\';\nimport { GlobalDeleteDialog } from \'@/src/components/GlobalDeleteDialog\';'
  );
}

// Add delete dialog state to KundenTab
code = code.replace(
  'function KundenTab({',
  'function KundenTab({\n  onDeleteCustomer,'
);

code = code.replace(
  'onEditCustomer: (c: Customer) => void',
  'onEditCustomer: (c: Customer) => void,\n  onDeleteCustomer: (id: string) => void'
);

code = code.replace(
  'const sortedCustomers = [...customers]',
  'const [deleteId, setDeleteId] = useState<string | null>(null);\n\n  const sortedCustomers = [...customers]'
);

// Add trash button to the customer list item header
code = code.replace(
  /<div className="flex justify-between items-start">(\s*)<div className="flex items-center space-x-4">/g,
  '<div className="flex justify-between items-start">$1<div className="flex items-center space-x-4">'
);

// Specifically replace inside the header
const oldHeader = `<button onClick={() => onEditCustomer(activeCustomer)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                  <Edit2 className="w-5 h-5" />
                </button>`;
const newHeader = `<button onClick={() => onEditCustomer(activeCustomer)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                  <Edit2 className="w-5 h-5" />
                </button>
                <button onClick={() => setDeleteId(activeCustomer.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Kunden löschen">
                  <Trash2 className="w-5 h-5" />
                </button>`;

code = code.replace(oldHeader, newHeader);

// Add GlobalDeleteDialog to KundenTab return
code = code.replace(
  '      </div>\n    </div>\n  );\n}\n\n// -----------------------------------------------------------------\n// TAB 2: RECHNER',
  `      </div>\n      <GlobalDeleteDialog\n        isOpen={!!deleteId}\n        onClose={() => setDeleteId(null)}\n        onConfirm={() => { if(deleteId) { onDeleteCustomer(deleteId); setDeleteId(null); } }}\n        title="Kunden löschen"\n        description="Sind Sie sicher, dass Sie diesen Kunden endgültig löschen möchten? Alle zugehörigen Daten gehen verloren."\n      />\n    </div>\n  );\n}\n\n// -----------------------------------------------------------------\n// TAB 2: RECHNER`
);


// In DashboardLayout: pass onDeleteCustomer
code = code.replace(
  'onEditCustomer={setEditingCustomer}',
  'onEditCustomer={setEditingCustomer}\n                  onDeleteCustomer={deleteCustomer}'
);
code = code.replace(
  'const { customers, activeCustomer, setActiveCustomer, loading, updateCustomer, addCustomer } = useCustomer();',
  'const { customers, activeCustomer, setActiveCustomer, loading, updateCustomer, addCustomer, deleteCustomer } = useCustomer();'
);

fs.writeFileSync('src/App.tsx', code);
