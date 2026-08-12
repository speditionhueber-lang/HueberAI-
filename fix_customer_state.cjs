const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('const [showMobileCustomerSelect')) {
  code = code.replace(
    '  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);',
    '  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);\n  const [showMobileCustomerSelect, setShowMobileCustomerSelect] = useState(false);'
  );
}

fs.writeFileSync('src/App.tsx', code);
console.log("State variable added");
