const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/<div className="flex items-center space-x-3">\s*<button\s*onClick=\{\(\) => handleStornoRechnung\(activeInv\)\}/g, '</div><div className="flex flex-wrap items-center gap-2"><button onClick={() => handleStornoRechnung(activeInv)}');

fs.writeFileSync('src/App.tsx', code);
