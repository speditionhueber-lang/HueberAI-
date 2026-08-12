const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  /onClick=\{generateKIAufgabenliste\}/,
  "onClick={() => generateKIAufgabenliste(currentCustomer)}"
);

fs.writeFileSync('src/App.tsx', code);
