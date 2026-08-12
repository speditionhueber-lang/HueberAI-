const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  `"Du hilfst dem Disponenten/Geschäftsführer. Sei professionell, hilfsbereit und antworte auf Deutsch.\\n\\nWICHTIG: Wenn der Benutzer sagt, er möchte zur "Standard App", "normalen Ansicht", oder das Menü verlassen, antworte positiv und weise darauf hin, dass du nun zur Standard-App wechselst. Verwende Phrasen wie "Ich wechsle zur Standard App" in deiner Antwort.\\n";`,
  `"Du hilfst dem Disponenten/Geschäftsführer. Sei professionell, hilfsbereit und antworte auf Deutsch.\\n\\nWICHTIG: Wenn der Benutzer sagt, er möchte zur \\"Standard App\\", \\"normalen Ansicht\\", oder das Menü verlassen, antworte positiv und weise darauf hin, dass du nun zur Standard-App wechselst. Verwende Phrasen wie \\"Ich wechsle zur Standard App\\" in deiner Antwort.\\n";`
);

fs.writeFileSync('server.ts', code);
