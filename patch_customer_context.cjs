const fs = require('fs');
let code = fs.readFileSync('src/contexts/customer-context.tsx', 'utf8');

code = code.replace(
  'updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;',
  'updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;\n  deleteCustomer: (id: string) => Promise<void>;'
);

code = code.replace(
  'const updateCustomer = async (id: string, updates: Partial<Customer>) => {',
  `const deleteCustomer = async (id: string) => {\n    try {\n      const docRef = doc(db, 'customers', id);\n      await deleteDoc(docRef);\n      setCustomers(prev => prev.filter(c => c.id !== id));\n      if (activeCustomer?.id === id) {\n        setActiveCustomer(null);\n      }\n    } catch (err) {\n      console.error('Error deleting customer:', err);\n      throw err;\n    }\n  };\n\n  const updateCustomer = async (id: string, updates: Partial<Customer>) => {`
);

code = code.replace(
  'value={{ customers, loading, activeCustomer, setActiveCustomer, addCustomer, updateCustomer, calculationParams, setCalculationParams, workflowState, setWorkflowState }}',
  'value={{ customers, loading, activeCustomer, setActiveCustomer, addCustomer, updateCustomer, deleteCustomer, calculationParams, setCalculationParams, workflowState, setWorkflowState }}'
);

fs.writeFileSync('src/contexts/customer-context.tsx', code);
