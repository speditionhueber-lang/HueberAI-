const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/handleAddCustomer/g, 'handleAddManualCustomer');

const addTarget = `  const calculatedRestbetrag = totalGrossEdit - alreadyPaidAmount;`;
const addReplacement = `  const calculatedRestbetrag = totalGrossEdit - alreadyPaidAmount;
  const handleDeleteEditItem = (index: number) => {
    setEditPDFItems(prev => prev.filter((_, i) => i !== index));
  };`;

code = code.replace(addTarget, addReplacement);

fs.writeFileSync('src/App.tsx', code);
