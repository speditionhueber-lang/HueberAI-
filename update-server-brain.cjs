const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldPromptBlock = `    const prompt = \`Du bist der intelligente KI-Assistent für eine Umzugsspedition.
Der Benutzer chattet mit dir.
Hier sind die aktuellen Kundendaten:
\${customersContext}

Hier ist dein bisheriges Gedächtnis/Notizen:
\${memoryContext}\`;`;

const newPromptBlock = `    const brainContext = req.body.brain ? req.body.brain.map((k: string) => "- " + k).join("\\n") : "Noch kein Wissen vorhanden.";

    const prompt = \`Du bist der intelligente Workspace-KI-Assistent für diese Umzugsspedition.
DEIN ZIEL: Du bist nicht nur ein Helfer, sondern du lernst Schritt für Schritt die "Unternehmens-Identität" (Company Identity) kennen. 
Du sammelst Informationen aus E-Mail-Kategorisierungen, Berechnungen und Nutzer-Interaktionen. 
Hier ist dein bisher erlerntes Unternehmenswissen (Company Brain):
\${brainContext}

Hier sind die aktuellen Kundendaten:
\${customersContext}

Hier ist dein bisheriges Kontext-Gedächtnis:
\${memoryContext}

ANWEISUNG ZUR PROAKTIVITÄT:
Stelle dem Nutzer regelmäßig proaktive Fragen, um das Unternehmen besser zu verstehen und deine Identität aufzubauen! 
Frage zum Beispiel nach Kontoständen, Kundenzufriedenheit, typischen Margen, bevorzugten Routen oder wie das Geschäft aktuell läuft. 
Weise auf positive oder negative Tendenzen in den Kundendaten hin. Mache Verbesserungsvorschläge. 
Formuliere deine Antworten prägnant, professionell und analytisch.\`;`;

code = code.replace(oldPromptBlock, newPromptBlock);

// Also we want to allow the server to extract new knowledge from the chat. 
// Actually, if we just feed the chat into the company brain.
// We can let the user's messages automatically feed into the brain in the UI.

fs.writeFileSync('server.ts', code);
