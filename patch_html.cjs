const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

code = code.replace(
  '</body>',
  '  <script>\n      if (\'serviceWorker\' in navigator) {\n        window.addEventListener(\'load\', () => {\n          navigator.serviceWorker.register(\'/sw.js\');\n        });\n      }\n    </script>\n  </body>'
);

fs.writeFileSync('index.html', code);
