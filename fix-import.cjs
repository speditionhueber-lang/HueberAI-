const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(
  "import { AIAssistantWidget } from '@/src/components/AIAssistantWidget';",
  "import { AIAssistantWidget } from '@/src/components/AIAssistantWidget';\nimport { BrainEvolutionWidget } from '@/src/components/BrainEvolutionWidget';"
);
fs.writeFileSync('src/App.tsx', code);
