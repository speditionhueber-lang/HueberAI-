const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const badMatchStart = /export default function App\(\) \{([\s\S]*?)if \(mobileAIMode\)/;
const textToReplaceRegex = /export default function App\(\) \{[\s\S]*?return \([\s\S]*?if \(mobileAIMode\) \{/g;
// Actually I just need to replace the content of `export default function App()` up to the current return.
// It's safer to grep what is there right now.
