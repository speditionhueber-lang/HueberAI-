const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

code = code.replace(/alert\('Feedback gespeichert!'\);/g, `alert('Feedback gespeichert!');
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = 'submitted';
                      setErledigteItems(newItems);`);
                      
code = code.replace(/alert\('Aktion gelernt! KI wird diesen Button in Zukunft vorschlagen.'\);/g, `alert('Aktion gelernt! KI wird diesen Button in Zukunft vorschlagen.');
                      const newItems = [...erledigteItems];
                      newItems[idx].feedback = 'submitted';
                      setErledigteItems(newItems);`);

fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
