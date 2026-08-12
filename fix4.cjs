const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// For DispositionTab
code = code.replace(
  /<\/p>\s*<\/div>\s*\{\/\* Status Action buttons \*\/\}\s*<div className="flex items-center space-x-3">/,
  '</p>\n              </div>\n              </div>\n              {/* Status Action buttons */}\n              <div className="flex flex-wrap items-center gap-2">'
);

// For MitarbeiterTab
code = code.replace(
  /<\/div>\s*<div className="flex items-center space-x-3">\s*<button\s*onClick=\{([^}]+)setIsEditModalOpen\(true\)\}/,
  '</div>\n              </div>\n              <div className="flex flex-wrap items-center gap-2">\n                <button\n                  onClick={$1setIsEditModalOpen(true)}'
);

fs.writeFileSync('src/App.tsx', code);
