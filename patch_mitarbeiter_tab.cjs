const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add delete dialog state to MitarbeiterTab
code = code.replace(
  'const [newEmpWage, setNewEmpWage] = useState(21.5);',
  'const [newEmpWage, setNewEmpWage] = useState(21.5);\n  const [deleteEmpId, setDeleteEmpId] = useState<string | null>(null);'
);

const empHeaderDelete = `
                          <div className="flex space-x-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                              {emp.role}
                            </span>
                            <button onClick={() => setDeleteEmpId(emp.id)} className="text-slate-300 hover:text-red-500 transition-colors" title="Mitarbeiter löschen">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
`;

code = code.replace(
  /<span className="inline-flex items-center px-2 py-0.5 rounded text-\[10px\] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">\s*\{emp.role\}\s*<\/span>/g,
  empHeaderDelete
);

code = code.replace(
  '    </div>\n  );\n}\n\n// -----------------------------------------------------------------\n// MAIN APP',
  `      <GlobalDeleteDialog
        isOpen={!!deleteEmpId}
        onClose={() => setDeleteEmpId(null)}
        onConfirm={() => { if(deleteEmpId) { setTeamList(prev => prev.filter(e => e.id !== deleteEmpId)); setDeleteEmpId(null); } }}
        title="Mitarbeiter löschen"
        description="Möchten Sie diesen Mitarbeiter wirklich aus dem System entfernen?"
      />
    </div>
  );
}

// -----------------------------------------------------------------
// MAIN APP`
);

fs.writeFileSync('src/App.tsx', code);
