const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix handleSelectCustomer
code = code.replace(
  '  const handleSelectCustomer = async (cust: Customer) => {\n    setActiveCustomer(cust);\n    if (!cust.items || cust.items.length === 0) {\n      await loadItemsForCustomer(cust.id);\n    }\n  };',
  '  const handleSelectCustomer = async (cust: Customer | null) => {\n    setActiveCustomer(cust);\n    if (cust) {\n      // loadItemsForCustomer(cust);\n    }\n  };'
);

// Fix globalOnAddDocument
const addDocTarget = `    globalOnAddDocument = (customer: Customer, type: string, url: string, docNumber: string) => {
      setDocuments(prev => [...prev, {
        id: 'doc_' + Date.now(),
        customerId: customer.id,
        customerName: customer.name,
        type: type,
        url: url,
        docNumber: docNumber,
        date: new Date().toISOString()
      }]);
    };`;
    
const addDocReplacement = `    globalOnAddDocument = (doc: any) => {
      setDocuments(prev => [...prev, doc]);
    };`;
code = code.replace(addDocTarget, addDocReplacement);

fs.writeFileSync('src/App.tsx', code);
