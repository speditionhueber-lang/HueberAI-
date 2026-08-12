const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf8');

const filteredCustomersLogic = `
  const filteredCustomers = customers.filter(c => 
    String(c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.address?.city && c.address.city.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (c.abholadresse?.strasse && c.abholadresse.strasse.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (mobileAIMode) {
`;

code = code.replace("  if (mobileAIMode) {", filteredCustomersLogic);
fs.writeFileSync('src/App.tsx', code);
