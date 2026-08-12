const fs = require('fs');
let c = fs.readFileSync('src/lib/imported-data.ts', 'utf8');

c = c.replace(/Customer\[,\]/g, 'Customer[] = []');
c = c.replace(/Customer\[,;/g, 'Customer[] = [];');

fs.writeFileSync('src/lib/imported-data.ts', c);
