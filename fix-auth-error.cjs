const fs = require('fs');
let code = fs.readFileSync('src/lib/auth.ts', 'utf8');

code = code.replace(
  'console.error("Failed to fetch token from firestore", e);',
  'console.warn("Could not fetch Drive token from Firestore (maybe offline or permissions).");'
);

fs.writeFileSync('src/lib/auth.ts', code);
