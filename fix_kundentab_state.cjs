const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  'import { \n  Users,',
  'import { \n  Users, \n  User,'
);

code = code.replace(
  '  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);',
  '  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);\n  const [showMobileCustomerSelect, setShowMobileCustomerSelect] = useState(false);'
);

fs.writeFileSync('src/App.tsx', code);
