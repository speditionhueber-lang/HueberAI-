const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  '  onEditCustomer?: (c: Customer) => void\n}) {',
  '  onEditCustomer?: (c: Customer) => void,\n  onDeleteCustomer?: (id: string) => void\n}) {'
);

fs.writeFileSync('src/App.tsx', code);
