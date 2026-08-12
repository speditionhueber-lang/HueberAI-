const fs = require('fs');
let code = fs.readFileSync('src/components/DokumenteTab.tsx', 'utf8');

if (!code.includes('import { GlobalDeleteDialog }')) {
  code = code.replace(
    'import { FileText, Search, Upload, HardDrive, LogOut, Loader2, ExternalLink, RefreshCw, Mail } from \'lucide-react\';',
    'import { FileText, Search, Upload, HardDrive, LogOut, Loader2, ExternalLink, RefreshCw, Mail, Trash2 } from \'lucide-react\';\nimport { GlobalDeleteDialog } from \'@/src/components/GlobalDeleteDialog\';'
  );
}

// drive delete method
if (!code.includes('deleteDriveFile')) {
  code = code.replace(
    'import { getOrCreateCustomerFolder, uploadFileToDrive, listFilesInFolder } from \'@/src/lib/drive\';',
    'import { getOrCreateCustomerFolder, uploadFileToDrive, listFilesInFolder, deleteDriveFile } from \'@/src/lib/drive\';'
  );
}

// Add onDeleteDocument to props
code = code.replace(
  '  documents: AppDocument[]\n}) {',
  '  documents: AppDocument[],\n  onDeleteDocument: (id: string) => void\n}) {'
);
code = code.replace(
  '  documents\n}:',
  '  documents,\n  onDeleteDocument\n}:'
);

// Add delete state
code = code.replace(
  '  const fileInputRef = useRef<HTMLInputElement>(null);',
  '  const fileInputRef = useRef<HTMLInputElement>(null);\n  const [deleteLocalDocId, setDeleteLocalDocId] = useState<string | null>(null);\n  const [deleteDriveFileId, setDeleteDriveFileId] = useState<string | null>(null);'
);

// Add Trash icon to local documents
const localDocHeader = `<div className="space-y-1">
                              <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                                {doc.type}
                              </span>
                              <h4 className="font-bold text-slate-800 text-sm">{doc.docNumber}</h4>
                            </div>`;
const newLocalDocHeader = `<div className="space-y-1">
                              <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                                {doc.type}
                              </span>
                              <h4 className="font-bold text-slate-800 text-sm">{doc.docNumber}</h4>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); setDeleteLocalDocId(doc.id); }} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Dokument löschen">
                              <Trash2 className="w-4 h-4" />
                            </button>`;
code = code.replace(localDocHeader, newLocalDocHeader);


// Add Trash icon to Drive files
const driveFileRow = `<ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 shrink-0" />
                                </a>`;
const newDriveFileRow = `<div className="flex items-center space-x-2">
                                    <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 shrink-0" />
                                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setDeleteDriveFileId(file.id); }} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Datei löschen">
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </a>`;
code = code.replace(driveFileRow, newDriveFileRow);

// Add GlobalDeleteDialogs at the end
code = code.replace(
  '    </div>\n  );\n}',
  `    </div>
      <GlobalDeleteDialog
        isOpen={!!deleteLocalDocId}
        onClose={() => setDeleteLocalDocId(null)}
        onConfirm={() => { if(deleteLocalDocId) { onDeleteDocument(deleteLocalDocId); setDeleteLocalDocId(null); } }}
        title="Dokument löschen"
        description="Möchten Sie dieses Dokument wirklich löschen?"
      />
      <GlobalDeleteDialog
        isOpen={!!deleteDriveFileId}
        onClose={() => setDeleteDriveFileId(null)}
        onConfirm={async () => {
          if (deleteDriveFileId && token) {
            try {
              await deleteDriveFile(token, deleteDriveFileId);
              setDeleteDriveFileId(null);
              loadDriveFiles();
            } catch (err) {
              console.error('Failed to delete drive file', err);
              alert('Fehler beim Löschen der Datei.');
            }
          }
        }}
        title="Google Drive Datei löschen"
        description="Möchten Sie diese Datei wirklich endgültig aus Google Drive löschen?"
      />
  );
}`
);

fs.writeFileSync('src/components/DokumenteTab.tsx', code);
