const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

code = code.replace(
  '    setIsSending(true);',
  '    setIsSending(true);\n    const token = localStorage.getItem("ms_graph_access_token");'
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
