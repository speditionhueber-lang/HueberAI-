const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add delete state to FinanzenTab
code = code.replace(
  'const [statusFilter, setStatusFilter] = useState<\'all\' | \'draft\' | \'sent\' | \'paid\'>(\'all\');',
  'const [statusFilter, setStatusFilter] = useState<\'all\' | \'draft\' | \'sent\' | \'paid\'>(\'all\');\n  const [deleteInvoiceId, setDeleteInvoiceId] = useState<string | null>(null);'
);

const invoiceRowAction = `
                          <button onClick={(e) => { e.stopPropagation(); setDeleteInvoiceId(inv.id); }} className="text-slate-400 hover:text-red-500 transition-colors p-1" title="Löschen">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
`;
code = code.replace(
  /<\/button>\s*<\/div>\s*<\/div>\s*<\/div>\s*\{expandedInvoice === inv.id && \(/g,
  (match) => {
    return match.replace(
      '                        </div>\n                      </div>\n',
      invoiceRowAction
    );
  }
);

code = code.replace(
  '    </div>\n  );\n}\n\n// -----------------------------------------------------------------\n// TAB 5: MITARBEITER TEAM',
  `      <GlobalDeleteDialog
        isOpen={!!deleteInvoiceId}
        onClose={() => setDeleteInvoiceId(null)}
        onConfirm={() => { if(deleteInvoiceId) { setInvoices(prev => prev.filter(i => i.id !== deleteInvoiceId)); setDeleteInvoiceId(null); } }}
        title="Rechnung löschen"
        description="Möchten Sie diese Rechnung wirklich endgültig löschen?"
      />
    </div>
  );
}

// -----------------------------------------------------------------
// TAB 5: MITARBEITER TEAM`
);

fs.writeFileSync('src/App.tsx', code);
