const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes("import { WorkspaceAIChat }")) {
   code = code.replace(
      /import \{ AIAssistantWidget \} from '\.\/components\/AIAssistantWidget';/,
      "import { AIAssistantWidget } from './components/AIAssistantWidget';\nimport { WorkspaceAIChat } from './components/WorkspaceAIChat';"
   );
}

// Add ChevronLeft and ChevronRight to lucide-react imports if not there
if (code.includes("import {") && code.includes("} from 'lucide-react';")) {
   if (!code.includes("ChevronLeft")) {
      code = code.replace(/} from 'lucide-react';/, ", ChevronLeft, ChevronRight } from 'lucide-react';");
   }
}

fs.writeFileSync('src/App.tsx', code);
