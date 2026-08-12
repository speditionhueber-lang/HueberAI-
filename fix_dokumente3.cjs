const fs = require('fs');
let code = fs.readFileSync('src/components/DokumenteTab.tsx', 'utf8');

code = code.replace(
  /description="Möchten Sie diese Datei wirklich endgültig aus Google Drive löschen\?"\s*\/>\s*\);\s*\}/,
  'description="Möchten Sie diese Datei wirklich endgültig aus Google Drive löschen?"\n      />\n    </>\n  );\n}'
);

fs.writeFileSync('src/components/DokumenteTab.tsx', code);
