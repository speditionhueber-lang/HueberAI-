const fs = require('fs');
let code = fs.readFileSync('src/lib/imported-data.ts', 'utf8');

// The objects look like: "role":"Kunde","status":"Abgeschlossen"}
code = code.replace(/,"role":"[^"]+","status":"[^"]+"/g, '');

fs.writeFileSync('src/lib/imported-data.ts', code);
