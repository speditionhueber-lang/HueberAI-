const fs = require('fs');
let code = fs.readFileSync('src/components/DokumenteTab.tsx', 'utf8');

code = code.replace(
  'return (\n    <div className="flex h-full bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">',
  'return (\n    <>\n    <div className="flex h-full bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">'
);

code = code.replace(
  '      <GlobalDeleteDialog\n        isOpen={!!deleteDriveFileId}',
  '      <GlobalDeleteDialog\n        isOpen={!!deleteDriveFileId}'
);

code = code.replace(
  /<\/GlobalDeleteDialog>\s*\);\s*\}/,
  '</GlobalDeleteDialog>\n    </>\n  );\n}'
);

fs.writeFileSync('src/components/DokumenteTab.tsx', code);
