const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const anchor = `    } else if (action === 'mail') {
      setMailDraft(data);
      setShowMailModal(true);
    } else {`;

const newCode = `    } else if (action === 'mail') {
      setMailDraft(data);
      setShowMailModal(true);
    } else if (action === 'open') {
      window.dispatchEvent(new CustomEvent('open-mail-from-ai', { detail: item.sender }));
    } else {`;

code = code.replace(anchor, newCode);
fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
