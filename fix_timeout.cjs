const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/setTimeout\(\(\) => onSelect\(null\), 10\)/g, 'setTimeout(() => onSelect(null), 150)');

fs.writeFileSync('src/App.tsx', code);
