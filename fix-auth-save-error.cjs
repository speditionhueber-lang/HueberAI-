const fs = require('fs');
let code = fs.readFileSync('src/lib/auth.ts', 'utf8');

code = code.replace(
  'console.error("Failed to save token to firestore", e);',
  'console.warn("Could not save Drive token to Firestore (maybe offline or permissions).");'
);

fs.writeFileSync('src/lib/auth.ts', code);
