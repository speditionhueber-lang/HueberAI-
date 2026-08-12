const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  `    if (!hasEmails) {
       prompt += "\\n\\nDa keine echten E-Mails übergeben wurden, generiere zur Simulation genau 2 realistische Umzugsanfragen und 1 wichtige E-Mail.";
    } else {
       prompt += "\\n\\nAnalysiere AUSSCHLIESSLICH die übergebenen E-Mails (ignoriere leere oder irrelevante Mails) und teile sie in 'anfragen' und 'wichtig' ein.";
    }`,
  `    if (!hasEmails) {
      return res.json({ anfragen: [], wichtig: [] });
    }
    
    prompt += "\\n\\nAnalysiere AUSSCHLIESSLICH die übergebenen E-Mails (ignoriere leere oder irrelevante Mails) und teile sie in 'anfragen' und 'wichtig' ein. Generiere KEINE fiktiven E-Mails.";`
);

fs.writeFileSync('server.ts', code);
