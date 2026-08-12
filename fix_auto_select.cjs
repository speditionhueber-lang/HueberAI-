const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
`  useEffect(() => {
    if (customers.length > 0 && !activeCustomer) {
      setActiveCustomer(customers[0]);
    }
  }, [customers, activeCustomer, setActiveCustomer]);`,
`  // useEffect(() => {
  //   if (customers.length > 0 && !activeCustomer) {
  //     setActiveCustomer(customers[0]);
  //   }
  // }, [customers, activeCustomer, setActiveCustomer]);`
);

fs.writeFileSync('src/App.tsx', code);
