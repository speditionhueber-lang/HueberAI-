const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace in RechnerTab, DispositionTab, MitarbeiterTab
code = code.replace(
  /function RechnerTab\(\) \{\s*[\s\S]*?return \(\s*<div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden">/g,
  (match) => match.replace('h-full', 'min-h-[800px] md:h-full').replace('overflow-hidden', 'md:overflow-hidden')
);

code = code.replace(
  /function DispositionTab\([^)]*\) \{\s*[\s\S]*?return \(\s*<div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden">/g,
  (match) => match.replace('h-full', 'min-h-[800px] md:h-full').replace('overflow-hidden', 'md:overflow-hidden')
);

code = code.replace(
  /function MitarbeiterTab\(\) \{\s*[\s\S]*?return \(\s*<div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden relative">/g,
  (match) => match.replace('h-full', 'min-h-[800px] md:h-full').replace('overflow-hidden', 'md:overflow-hidden')
);

fs.writeFileSync('src/App.tsx', code);
