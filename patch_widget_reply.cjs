const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

// For Anfragen: Replace "Fehlende Daten erfragen" and "Absagen" with KI responses.
code = code.replace(
  /onClick=\{\(\) => handleAction\(item.id, 'mail', \{\s*to: item.sender,\s*subject: 'Fehlende Informationen zu Ihrer Umzugsanfrage',\s*body: 'Sehr geehrte\(r\)[^}]+}\)}/g,
  `onClick={() => handleAction(item.id, 'mail', { to: item.sender, subject: 'Rückfrage zu Ihrer Umzugsanfrage', body: item.suggestedReply || 'Sehr geehrte(r) ' + item.sender + ',\\n\\nwir benötigen noch weitere Daten.\\n\\nMit freundlichen Grüßen\\nTeam Hueber' })}`
);

code = code.replace(
  /<Mail className="w-4 h-4 mr-1.5 text-blue-500" \/> Fehlende Daten erfragen/g,
  `<Mail className="w-4 h-4 mr-1.5 text-blue-500" /> KI-Antwort (Rückfragen) generiert`
);

code = code.replace(
  /onClick=\{\(\) => handleAction\(item.id, 'mail', \{\s*to: item.sender,\s*subject: 'Ihre Mahnung vom 21.07.2026',\s*body: 'Vielen Dank für Ihre Nachricht,\\n\\nDie Mahnung vom 21.07.2026 werden wir so bald als möglich begleichen, wir bitten um Verständnis.\\n\\nMit freundlichen Grüßen\\nTeam Hueber'\s*}\)}/g,
  `onClick={() => handleAction(item.id, 'mail', { to: item.sender, subject: 'Antwort auf Ihre Nachricht', body: item.suggestedReply || 'Guten Tag,\\n\\nvielen Dank für Ihre Nachricht. Wir werden uns schnellstmöglich darum kümmern.\\n\\nMit freundlichen Grüßen\\nTeam Hueber' })}`
);

code = code.replace(
  /<Mail className="w-4 h-4 mr-1.5" \/> Darauf reagieren/g,
  `<Mail className="w-4 h-4 mr-1.5" /> KI-Antwort generiert`
);


fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
