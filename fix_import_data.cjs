const fs = require('fs');
let content = fs.readFileSync('src/lib/imported-data.ts', 'utf8');

// Replace the messed up line:
// const handcraftedCustomers: Customer[
//   {"id":"cus_auto_1" ... }
// with:
// const handcraftedCustomers: Customer[] = [
//   {"id":"cus_auto_1" ... }

content = content.replace(/const handcraftedCustomers: Customer\[\n\s*\{"id"/, 'const handcraftedCustomers: Customer[] = [\n  {"id"');
fs.writeFileSync('src/lib/imported-data.ts', content);
