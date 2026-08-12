const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldCatch = `    res.json({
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
    });`;

const newCatch = `    res.json({
      anfragen: [],
      wichtig: []
    });`;

code = code.replace(oldCatch, newCatch);
fs.writeFileSync('server.ts', code);
