const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

code = code.replace(
  '  const handleSendEmail = async (isDraft: boolean = false) => {\n    if (!composeTo || !composeSubject) return;\n    setIsSending(true);\n    try {',
  '  const handleSendEmail = async (isDraft: boolean = false) => {\n    if (!composeTo || !composeSubject) return;\n    setIsSending(true);\n    const token = localStorage.getItem("ms_graph_access_token");\n    try {'
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
