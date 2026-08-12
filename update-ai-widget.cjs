const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

// 1. Update imports
if (!code.includes('CheckCircle')) {
  code = code.replace("import { Sparkles", "import { Sparkles, CheckCircle, MessageSquare, ThumbsDown, Edit3, ");
}

// 2. Add Erledigt tab type
code = code.replace(/useState<'anfragen' \| 'wichtig'>\('anfragen'\)/g, "useState<'anfragen' | 'wichtig' | 'erledigt'>('anfragen')");

// 3. Add ErledigteItems state
if (!code.includes('erledigteItems')) {
  code = code.replace("const [mailDraft, setMailDraft] = useState({ to: '', subject: '', body: '' });", 
  "const [mailDraft, setMailDraft] = useState({ to: '', subject: '', body: '' });\n  const [erledigteItems, setErledigteItems] = useState<any[]>([]);");
}

// 4. Update handleAction
code = code.replace(/const handleAction = \(id: string, action: string, data\?: any\) => \{/g, 
  "const handleAction = (item: any, action: string, data?: any, label?: string) => {\n    const id = item.id;");

// Update all handleAction calls
code = code.replace(/handleAction\(item\.id, 'import'\)/g, "handleAction(item, 'import', null, 'Kunde anlegen')");
code = code.replace(/handleAction\(item\.id, 'mail', \{/g, "handleAction(item, 'mail', {");
code = code.replace(/handleAction\(item\.id, 'ignore'\)/g, "handleAction(item, 'ignore', null, 'Ignorieren')");
code = code.replace(/handleAction\(item\.id, 'pay'\)/g, "handleAction(item, 'pay', null, 'Zahlen')");
code = code.replace(/handleAction\(item\.id, action\.type, action\.mailDraft, action\.label\)/g, "handleAction(item, action.type, action.mailDraft, action.label)");

// Replace alert and mail modal logic to also set handled item
code = code.replace(/\/\/ setHandledItems\(prev => \[\.\.\.prev, id\]\); \/\/ Uncomment to hide after action/g, 
  "setHandledItems(prev => [...prev, id]);\n    setErledigteItems(prev => [{ id, originalItem: item, actionLabel: label || action, feedback: null }, ...prev]);");

fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
