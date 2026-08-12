const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  'onEditCustomer }: { \n  customers: Customer[], ',
  'onEditCustomer }: { \n  customers: Customer[], \n  onDeleteCustomer?: (id: string) => void,'
);

fs.writeFileSync('src/App.tsx', code);
