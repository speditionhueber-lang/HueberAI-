const fs = require('fs');
let code = fs.readFileSync('src/components/WorkspaceAIChat.tsx', 'utf8');

// Add import
code = code.replace(
  "import { useMemory } from '@/src/lib/memory';",
  "import { useMemory } from '@/src/lib/memory';\nimport { useCompanyBrain } from '@/src/lib/useCompanyBrain';\nimport { Brain } from 'lucide-react';"
);

// Add hook inside component
code = code.replace(
  "const { memory, addMemory } = useMemory();",
  "const { memory, addMemory } = useMemory();\n  const { brain, addKnowledge } = useCompanyBrain();"
);

// Add to fetch payload
code = code.replace(
  "memory: memory",
  "memory: memory,\n          brain: brain.knowledgeBase"
);

// Render the Brain Level Header
const oldHeader = `<div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">`;
const newHeader = `<div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center space-x-3 absolute left-1/2 -translate-x-1/2">
          <div className="flex flex-col items-center">
            <div className="flex items-center space-x-1.5 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full text-xs font-bold border border-indigo-100">
              <Brain className="w-4 h-4" />
              <span>KI-Unternehmens-Identität: Level {brain.level}</span>
            </div>
            <div className="w-32 h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: \`\${(brain.xp / (brain.level * 50)) * 100}%\` }}></div>
            </div>
          </div>
        </div>`;
code = code.replace(oldHeader, newHeader);

// In order to catch the AI teaching us things, maybe we intercept if the AI says something specific? 
// For now, let's just let the AI know it can prompt the user.

fs.writeFileSync('src/components/WorkspaceAIChat.tsx', code);
