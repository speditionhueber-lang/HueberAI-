const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldSignature = `function DispositionTab({
  customers = [],
  activeCustomer = null,
  onSelectCustomer
}: DispositionTabProps) {
  const [searchQuery, setSearchQuery] = useState('');`;

const newSignature = `function DispositionTab({
  customers = [],
  activeCustomer = null,
  onSelectCustomer
}: DispositionTabProps) {
  const { updateCustomer } = useCustomer();
  const [searchQuery, setSearchQuery] = useState('');`;

code = code.replace(oldSignature, newSignature);
fs.writeFileSync('src/App.tsx', code);
