const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Update the JSON schema in the prompt to include suggestedReply
code = code.replace(
  `"isAcceptance": false, \n      "timeAgo": "Empfangsdatum/Zeitpunkt (z.B. Heute 10:30)"`,
  `"isAcceptance": false, \n      "timeAgo": "Empfangsdatum/Zeitpunkt (z.B. Heute 10:30)",\n      "suggestedReply": "Ein automatisch generierter Entwurf für eine passende Antwort-E-Mail (inkl. Grußformel) basierend auf dem Inhalt. Bei fehlenden Daten frage diese höflich an."`
);

code = code.replace(
  `"analysis": "Kurze KI-Analyse des Problems / Handlungsbedarf",\n      "timeAgo": "Empfangsdatum/Zeitpunkt"`,
  `"analysis": "Kurze KI-Analyse des Problems / Handlungsbedarf",\n      "timeAgo": "Empfangsdatum/Zeitpunkt",\n      "suggestedReply": "Ein automatisch generierter Entwurf für eine passende Antwort-E-Mail (z.B. Bitte um Fristverlängerung oder Bestätigung, inkl. Grußformel)."`
);

fs.writeFileSync('server.ts', code);
