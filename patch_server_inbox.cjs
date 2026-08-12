const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const newEndpoint = `
// API: Analyze Inbox (AI Assistent)
app.get('/api/ai/analyze-inbox', async (req, res) => {
  try {
    const ai = getGeminiClient();
    const prompt = "Generiere simulierte, realistische E-Mail-Eingänge für eine Umzugsfirma (Spedition Hueber) und analysiere sie direkt.\\n" +
      "Gib ein JSON im folgenden Format zurück:\\n" +
      "{\\n" +
      "  \\"anfragen\\": [\\n" +
      "    {\\n" +
      "      \\"id\\": \\"a1\\",\\n" +
      "      \\"sender\\": \\"Name des Absenders\\",\\n" +
      "      \\"subject\\": \\"Betreff der E-Mail\\",\\n" +
      "      \\"content\\": \\"Inhalt der E-Mail (Kunde fragt nach Umzug, oder akzeptiert ein Angebot)\\",\\n" +
      "      \\"missing\\": [\\"Liste von fehlenden Daten für ein Angebot, z.B. 'Zieladresse', 'Stockwerk' - leer wenn alles da ist oder Angebot akzeptiert wurde\\"],\\n" +
      "      \\"issues\\": [\\"Liste von Problemen, z.B. 'Datum ist sehr kurzfristig' - sonst leer\\"],\\n" +
      "      \\"isAcceptance\\": false,\\n" +
      "      \\"timeAgo\\": \\"Vor 15 Min\\"\\n" +
      "    }\\n" +
      "  ],\\n" +
      "  \\"wichtig\\": [\\n" +
      "    {\\n" +
      "      \\"id\\": \\"w1\\",\\n" +
      "      \\"sender\\": \\"Absender (z.B. Buchhaltung, Lieferant)\\",\\n" +
      "      \\"subject\\": \\"Betreff (z.B. Mahnung, Wichtige Info)\\",\\n" +
      "      \\"content\\": \\"Inhalt der E-Mail\\",\\n" +
      "      \\"analysis\\": \\"Kurze KI-Analyse des Problems (z.B. 'Enthält Mahnung vom 21.07. Handlungsbedarf!')\\",\\n" +
      "      \\"timeAgo\\": \\"Vor 2 Std\\"\\n" +
      "    }\\n" +
      "  ]\\n" +
      "}\\n" +
      "Generiere genau 2 Anfragen (eine mit fehlenden Daten, eine Angebotsannahme) und 1 wichtige E-Mail.";

    const response = await ai.interactions.create({
      model: 'gemini-1.5-flash',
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

// -----------------------------------------------------------------
`;

code = code.replace(/\/\/ -----------------------------------------------------------------\n\/\/ Serve Frontend App/, newEndpoint + '// Serve Frontend App');
fs.writeFileSync('server.ts', code);
