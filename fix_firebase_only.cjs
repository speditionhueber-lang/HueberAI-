const fs = require('fs');
let code = fs.readFileSync('src/contexts/customer-context.tsx', 'utf8');

code = code.replace(
`        // Ensure local imported data is also present if not in Firebase yet
        const mergedMap = new Map<string, Customer>();
        importedCustomers.forEach(c => {
          mergedMap.set(c.id, c);
        });
        localCustom.forEach(c => {
          mergedMap.set(c.id, c);
        });
        list.forEach(c => {
          mergedMap.set(c.id, c);
        });
        
        const mergedList = Array.from(mergedMap.values());`,
`        const mergedList = [...list];`
);

code = code.replace(
`      }, (error) => {
        console.error("Firestore Listen failed:", error);
        const mergedMap = new Map<string, Customer>();
        importedCustomers.forEach(c => mergedMap.set(c.id, c));
        localCustom.forEach(c => mergedMap.set(c.id, c));
        const mergedList = Array.from(mergedMap.values());
        mergedList.sort((a, b) => getSafeTime(b.createdAt) - getSafeTime(a.createdAt));
        setCustomers(mergedList);`,
`      }, (error) => {
        console.error("Firestore Listen failed:", error);
        setCustomers([]);`
);

code = code.replace(
`    } catch (e) {
      console.warn("Firebase context init failed, fallback to local & static data:", e);
      const localCustom = getLocalCustomCustomers();
      const mergedMap = new Map<string, Customer>();
      importedCustomers.forEach(c => mergedMap.set(c.id, c));
      localCustom.forEach(c => mergedMap.set(c.id, c));
      const mergedList = Array.from(mergedMap.values());
      mergedList.sort((a, b) => getSafeTime(b.createdAt) - getSafeTime(a.createdAt));
      setCustomers(mergedList);
      setLoading(false);
    }`,
`    } catch (e) {
      console.warn("Firebase context init failed, no fallback data provided:", e);
      setCustomers([]);
      setLoading(false);
    }`
);

fs.writeFileSync('src/contexts/customer-context.tsx', code);
