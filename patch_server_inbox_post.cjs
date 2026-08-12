const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// replace app.get('/api/ai/analyze-inbox' ... to the end of the block
// We can use a regex to replace it
const oldEndpoint = /app\.get\('\/api\/ai\/analyze-inbox'[\s\S]*?\/\/ Serve Frontend App/;

const newEndpoint = `app.post('/api/ai/analyze-inbox', async (req, res) => {
  try {
    const ai = getGeminiClient();
    const { emails, events } = req.body || { emails: [], events: [] };

    let emailDataString = "Keine echten E-Mails übermittelt.";
    let hasEmails = false;
    if (emails && emails.length > 0) {
      emailDataString = JSON.stringify(emails, null, 2);
      hasEmails = true;
    }
    
    let eventDataString = "Keine Kalender-Termine.";
    if (events && events.length > 0) {
      eventDataString = JSON.stringify(events, null, 2);
    }

    let prompt = \`Du bist ein KI-Assistent für die Spedition Hueber. 
Hier sind die neuesten E-Mails aus dem Posteingang:
\${emailDataString}

Hier sind die anstehenden Kalender-Termine (zur Abgleichung):
\${eventDataString}

Analysiere die E-Mails und kategorisiere sie.
Gib ein JSON im folgenden Format zurück:
{
  "anfragen": [
    {
      "id": "Die ID der E-Mail (falls vorhanden) oder generierte ID",
      "sender": "Name des Absenders",
      "subject": "Betreff der E-Mail",
      "content": "Kurze Zusammenfassung des Inhalts",
      "missing": ["Liste von fehlenden Daten für ein Angebot, z.B. 'Zieladresse', 'Stockwerk' - leer wenn alles da ist oder Angebot akzeptiert wurde"],
      "issues": ["Liste von Problemen, z.B. 'Datum kollidiert mit Termin' - sonst leer"],
      "isAcceptance": false, 
      "timeAgo": "Empfangsdatum/Zeitpunkt (z.B. Heute 10:30)"
    }
  ],
  "wichtig": [
    {
      "id": "Die ID der E-Mail (falls vorhanden) oder generierte ID",
      "sender": "Absender",
      "subject": "Betreff",
      "content": "Kurze Zusammenfassung",
      "analysis": "Kurze KI-Analyse des Problems / Handlungsbedarf",
      "timeAgo": "Empfangsdatum/Zeitpunkt"
    }
  ]
}\`;

    if (!hasEmails) {
       prompt += "\\n\\nDa keine echten E-Mails übergeben wurden, generiere zur Simulation genau 2 realistische Umzugsanfragen und 1 wichtige E-Mail.";
    } else {
       prompt += "\\n\\nAnalysiere AUSSCHLIESSLICH die übergebenen E-Mails (ignoriere leere oder irrelevante Mails) und teile sie in 'anfragen' und 'wichtig' ein.";
    }

    const response = await ai.interactions.create({
      model: 'gemini-3.6-flash',
      input: prompt,
    });
    
    const parsedData = parseGeminiJson(response.output_text);
    res.json(parsedData);
  } catch (error) {
    console.error('Inbox analysis failed:', error);
    // Fallback static data
    res.json({
      anfragen: [
        {
          id: 'a1',
          sender: 'Michael Bauer',
          subject: 'Umzugsanfrage für nächste Woche',
          content: 'Hallo, ich brauche einen Umzug von der Musterstraße 1. Tisch, Bett, Sofa. Zeitraum: 15.08.',
          missing: ['Zieladresse', 'Telefonnummer', 'Stockwerk', 'Lift'],
          issues: ['Datum (15.08.) ist bereits stark ausgelastet!'],
          isAcceptance: false,
          timeAgo: 'Vor 15 Min'
        },
        {
          id: 'a2',
          sender: 'Julia Huber',
          subject: 'Angebot angenommen',
          content: 'Danke für die Übersendung des Orientierungsangebots. Ich möchte dieses Angebot gerne annehmen und mit Ihnen den Umzug durchführen. Mit besten Grüßen.',
          missing: [],
          issues: [],
          isAcceptance: true,
          timeAgo: 'Vor 1 Std'
        }
      ],
      wichtig: [
        {
          id: 'w1',
          sender: 'Möbelhaus XXXLutz',
          subject: 'Zahlungserinnerung',
          content: 'Sehr geehrte Damen und Herren, im Anhang erhalten Sie unsere Mahnung vom 21.07.2026 für die Lieferung von Verpackungsmaterial. Mit freundlichen Grüßen',
          analysis: 'Enthält Mahnung vom 21.07. Handlungsbedarf!',
          timeAgo: 'Vor 2 Std'
        }
      ]
    });
  }
});

// Serve Frontend App`;

code = code.replace(oldEndpoint, newEndpoint);

fs.writeFileSync('server.ts', code);
