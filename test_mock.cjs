require('ts-node').register();
const { importedCustomers } = require('./src/lib/imported-data.ts');
console.log(importedCustomers.length);
