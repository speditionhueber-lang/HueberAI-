const fs = require('fs');
let code = fs.readFileSync('src/components/WorkspaceAIChat.tsx', 'utf8');

if (!code.includes('import Markdown')) {
  code = code.replace(
    'import { useState, useRef, useEffect } from \'react\';',
    'import { useState, useRef, useEffect } from \'react\';\nimport Markdown from \'react-markdown\';'
  );
}

const origText = '<p className="text-xs leading-relaxed font-medium">{m.content}</p>';
const mdText = `              <div className="text-xs leading-relaxed font-medium markdown-body [&>ul]:list-disc [&>ul]:pl-4 [&>ol]:list-decimal [&>ol]:pl-4 [&>p]:mb-2 [&>h1]:font-bold [&>h2]:font-bold [&>h3]:font-bold [&>strong]:font-bold">
                {m.role === 'ai' ? <Markdown>{m.content}</Markdown> : <p>{m.content}</p>}
              </div>`;

if (code.includes(origText)) {
  code = code.replace(origText, mdText);
  console.log("Replaced chat rendering with Markdown");
}

fs.writeFileSync('src/components/WorkspaceAIChat.tsx', code);
