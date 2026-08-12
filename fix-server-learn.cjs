const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const categorizerEndpoint = `// API: Bulk Categorize Emails
app.post('/api/ai/categorize-emails', async (req, res) => {`;

const newCode = `// API: Learn Email Rule
app.post('/api/ai/learn-email-rule', async (req, res) => {
  try {
    const ai = getGeminiClient();
    const { emailText, oldCategory, newCategory } = req.body;
    
    if (!emailText || !newCategory) {
       return res.json({ rule: null });
    }
    
    const prompt = \`Du bist ein KI-System, das E-Mail-Klassifizierungsregeln lernt.
Der Benutzer hat eine E-Mail manuell von "\${oldCategory || 'Unbekannt'}" nach "\${newCategory}" verschoben.
Hier ist der Inhalt der E-Mail:
---
\${emailText.substring(0, 500)}
---
Formuliere eine extrem kurze, prägnante Regel (max 1-2 Sätze), warum ähnliche E-Mails zukünftig als "\${newCategory}" eingestuft werden sollten. 
Antworte NUR mit der Regel, ohne Einleitung.\`;

    const response = await ai.interactions.create({
      model: 'gemini-3.6-flash',
      input: prompt,
    });
    
    res.json({ rule: response.output_text.trim() });
  } catch (error) {
    console.error('Learning failed:', error);
    res.json({ rule: null });
  }
});

// API: Bulk Categorize Emails
app.post('/api/ai/categorize-emails', async (req, res) => {`;

code = code.replace(categorizerEndpoint, newCode);

// Also need to pass learned rules to the categorizer prompt
const categorizePrompt = `Verfügbare Kategorien:
- "Junk": Spam, Newsletter, automatische Benachrichtigungen, unwichtige E-Mails.
- "Kunden": Neue Anfragen für Umzüge, Besichtigungen, Angebote von echten Kunden (die noch nicht bearbeitet wurden).
- "Wichtig": E-Mails, die dringend bearbeitet werden müssen (z.B. Reklamationen, Stornierungen, dringende Terminänderungen, wichtige Dokumente).
- "Sonstige": Alle anderen E-Mails (z.B. interne Kommunikation, allgemeine Rückfragen, Rechnungen, Auftragsbestätigungen), die nicht in die anderen Kategorien passen.

Hier sind die E-Mails:
\${emailDataString}

Gib ein JSON-Objekt zurück, bei dem die Schlüssel die E-Mail-IDs sind und die Werte die entsprechende Kategorie.`;

const categorizePromptNew = `Verfügbare Kategorien:
- "Junk": Spam, Newsletter, automatische Benachrichtigungen, unwichtige E-Mails.
- "Kunden": Neue Anfragen für Umzüge, Besichtigungen, Angebote von echten Kunden (die noch nicht bearbeitet wurden).
- "Wichtig": E-Mails, die dringend bearbeitet werden müssen (z.B. Reklamationen, Stornierungen, dringende Terminänderungen, wichtige Dokumente).
- "Sonstige": Alle anderen E-Mails (z.B. interne Kommunikation, allgemeine Rückfragen, Rechnungen, Auftragsbestätigungen), die nicht in die anderen Kategorien passen.

\${req.body.learnedRules && req.body.learnedRules.length > 0 ? 'WICHTIG! Der Benutzer hat folgende spezifische Regeln durch manuelle Korrekturen gelernt:\\n' + req.body.learnedRules.join('\\n') + '\\nBitte wende diese Regeln priorisiert an!\\n' : ''}
Hier sind die E-Mails:
\${emailDataString}

Gib ein JSON-Objekt zurück, bei dem die Schlüssel die E-Mail-IDs sind und die Werte die entsprechende Kategorie.`;

code = code.replace(categorizePrompt, categorizePromptNew);

fs.writeFileSync('server.ts', code);
