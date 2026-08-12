const fs = require('fs');

let code = fs.readFileSync('src/lib/types.ts', 'utf8');

if (!code.includes('umzugskartons?: string;')) {
  code = code.replace(
    /export interface Gegenstaende \{/g,
    "export interface Gegenstaende {\n  umzugskartons?: string;"
  );
  fs.writeFileSync('src/lib/types.ts', code);
}
