const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = "import { AIAssistantWidget } from './components/AIAssistantWidget';\n";
const firstIndex = code.indexOf(target);
const lastIndex = code.lastIndexOf(target);

if (firstIndex !== lastIndex && firstIndex !== -1) {
   // Remove the last occurrence
   code = code.substring(0, lastIndex) + code.substring(lastIndex + target.length);
}

fs.writeFileSync('src/App.tsx', code);
