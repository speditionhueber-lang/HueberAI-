const fs = require('fs');
let code = fs.readFileSync('src/contexts/customer-context.tsx', 'utf8');

code = code.replace(
`        const mergedList = [...list];`,
`        const mergedMap = new Map<string, Customer>();
        importedCustomers.forEach(c => {
          mergedMap.set(c.id, c);
        });
        localCustom.forEach(c => {
          mergedMap.set(c.id, c);
        });
        list.forEach(c => {
          mergedMap.set(c.id, c);
        });
        
        const mergedList = Array.from(mergedMap.values());`
);

code = code.replace(
`      if (!firestore) {
        setCustomers([]);
        setLoading(false);
        return;
      }`,
`      if (!firestore) {
        const mergedMap = new Map<string, Customer>();
        importedCustomers.forEach(c => mergedMap.set(c.id, c));
        localCustom.forEach(c => mergedMap.set(c.id, c));
        const mergedList = Array.from(mergedMap.values());
        mergedList.sort((a, b) => getSafeTime(b.createdAt) - getSafeTime(a.createdAt));
        setCustomers(mergedList);
        setLoading(false);
        return;
      }`
);

fs.writeFileSync('src/contexts/customer-context.tsx', code);
