const fs = require('fs');
let code = fs.readFileSync('src/components/DokumenteTab.tsx', 'utf8');

code = code.replace(
  'return (\n    <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden">',
  'return (\n    <>\n    <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden">'
);

code = code.replace(
  /<\/GlobalDeleteDialog>\s*\);\s*\}/,
  '</GlobalDeleteDialog>\n    </>\n  );\n}'
);

fs.writeFileSync('src/components/DokumenteTab.tsx', code);
