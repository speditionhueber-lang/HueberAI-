const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldEffect = `  // Keep custom notes synced when currentCustomer changes
  useEffect(() => {
    if (currentCustomer) {
      setCustomNotes(currentCustomer.anmerkungen || '');
    }
  }, [currentCustomer?.id]);`;

const newEffect = `  // Keep custom notes synced when currentCustomer changes
  useEffect(() => {
    if (currentCustomer) {
      let defaultNotes = currentCustomer.anmerkungen || '';
      if (currentCustomer.transcript) {
        defaultNotes += (defaultNotes ? '\\n\\n---\\n\\n' : '') + 'Aus Textimport:\\n' + currentCustomer.transcript;
      }
      setCustomNotes(defaultNotes);
      
      if (currentCustomer.kiAufgabenliste) {
        setKiAufgabenliste(currentCustomer.kiAufgabenliste);
      } else {
        generateKIAufgabenliste(currentCustomer);
      }
    }
  }, [currentCustomer?.id, currentCustomer?.kiAufgabenliste]);`;

code = code.replace(oldEffect, newEffect);

const oldGen = `  const generateKIAufgabenliste = () => {
    setIsGeneratingKI(true);
    setTimeout(() => {
      const items = parsedInventory.items;
      let tasks = [];
      tasks.push("- Böden im Abholort und Zielort sicher abdecken");
      
      const hasFragile = items.some(i => i.name.toLowerCase().includes('geschirr') || i.name.toLowerCase().includes('glas') || i.name.toLowerCase().includes('spiegel') || i.name.toLowerCase().includes('bild'));
      if (hasFragile) tasks.push("- Vorsicht bei zerbrechlichen Gegenständen! Ausreichend Luftpolsterfolie und Packdecken mitnehmen.");
      
      const hasFurniture = items.some(i => i.name.toLowerCase().includes('schrank') || i.name.toLowerCase().includes('bett') || i.name.toLowerCase().includes('tisch'));
      if (hasFurniture) tasks.push("- Werkzeugkoffer für Möbelmontage bereitstellen");
      
      const hasHeavy = items.some(i => i.name.toLowerCase().includes('klavier') || i.name.toLowerCase().includes('waschmaschine') || i.name.toLowerCase().includes('kühlschrank'));
      if (hasHeavy) tasks.push("- Tragegurte und Sackkarre für Schwerlast einplanen");
      
      const boxCount = items.filter(i => i.name.toLowerCase().includes('karton')).reduce((acc, i) => acc + i.count, 0);
      if (boxCount > 0) tasks.push(\`- Mindestens \${boxCount} Umzugskartons verladen\`);

      tasks.push("- Nach dem Entladen LKW fegen und Packmaterial zusammenräumen");
      
      setKiAufgabenliste(tasks.join('\\n'));
      setIsGeneratingKI(false);
    }, 1000);
  };`;

const newGen = `  const generateKIAufgabenliste = (targetCustomer: any = currentCustomer) => {
    if (!targetCustomer) return;
    setIsGeneratingKI(true);
    setTimeout(async () => {
      const items = parsedInventory.items;
      let tasks = [];
      tasks.push("- Böden im Abholort und Zielort sicher abdecken");
      
      const hasFragile = items.some(i => i.name.toLowerCase().includes('geschirr') || i.name.toLowerCase().includes('glas') || i.name.toLowerCase().includes('spiegel') || i.name.toLowerCase().includes('bild'));
      if (hasFragile) tasks.push("- Vorsicht bei zerbrechlichen Gegenständen! Ausreichend Luftpolsterfolie und Packdecken mitnehmen.");
      
      const hasFurniture = items.some(i => i.name.toLowerCase().includes('schrank') || i.name.toLowerCase().includes('bett') || i.name.toLowerCase().includes('tisch'));
      if (hasFurniture) tasks.push("- Werkzeugkoffer für Möbelmontage bereitstellen");
      
      const hasHeavy = items.some(i => i.name.toLowerCase().includes('klavier') || i.name.toLowerCase().includes('waschmaschine') || i.name.toLowerCase().includes('kühlschrank'));
      if (hasHeavy) tasks.push("- Tragegurte und Sackkarre für Schwerlast einplanen");
      
      const boxCount = items.filter(i => i.name.toLowerCase().includes('karton')).reduce((acc, i) => acc + i.count, 0);
      if (boxCount > 0) tasks.push(\`- Mindestens \${boxCount} Umzugskartons verladen\`);

      tasks.push("- Nach dem Entladen LKW fegen und Packmaterial zusammenräumen");
      
      const generated = tasks.join('\\n');
      setKiAufgabenliste(generated);
      setIsGeneratingKI(false);
      
      try {
        await updateCustomer(targetCustomer.id, { kiAufgabenliste: generated });
      } catch (err) {
        console.error('Failed to save KI-Aufgabenliste', err);
      }
    }, 1000);
  };`;

code = code.replace(oldGen, newGen);

fs.writeFileSync('src/App.tsx', code);
