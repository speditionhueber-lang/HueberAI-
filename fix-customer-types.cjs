const fs = require('fs');
let code = fs.readFileSync('src/lib/types.ts', 'utf8');

code = code.replace(
  'hasInvoiceCreated?: boolean;',
  'hasInvoiceCreated?: boolean;\n  arCreated?: boolean;\n  reCreated?: boolean;'
);

fs.writeFileSync('src/lib/types.ts', code);
