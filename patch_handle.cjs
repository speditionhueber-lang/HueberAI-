const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldHandle = `    generateLieferscheinPDF(
      currentCustomer,
      jobObj,
      itemsList,
      allWorkers.length > 0 ? allWorkers : ['Fahrer / Träger'],
      customNotes || currentCustomer.anmerkungen || '',
      null,
      'download',
      docNum,
      calcVolume,
      startTime,
      endTime
    );`;

const newHandle = `    if (globalOnTriggerLieferschein) {
      globalOnTriggerLieferschein(
        currentCustomer,
        jobObj,
        itemsList,
        allWorkers.length > 0 ? allWorkers : ['Fahrer / Träger'],
        customNotes || currentCustomer.anmerkungen || ''
      );
    } else {
      generateLieferscheinPDF(
        currentCustomer,
        jobObj,
        itemsList,
        allWorkers.length > 0 ? allWorkers : ['Fahrer / Träger'],
        customNotes || currentCustomer.anmerkungen || '',
        null,
        'download',
        docNum,
        calcVolume,
        startTime,
        endTime
      );
    }`;

code = code.replace(oldHandle, newHandle);
fs.writeFileSync('src/App.tsx', code);
