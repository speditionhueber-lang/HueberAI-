const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

// Replace the static arrays with state and useEffect
const oldArrays = `  const anfragen = [
    {
      id: 'a1',
      sender: 'Kunde X',
      subject: 'Umzugsanfrage für nächste Woche',
      content: 'Hallo, ich brauche einen Umzug von der Musterstraße 1. Tisch, Bett, Sofa. Zeitraum: 15.08.',
      missing: ['Zieladresse', 'Telefonnummer', 'Stockwerk', 'Lift'],
      issues: ['Datum (15.08.) ist bereits stark ausgelastet!'],
    },
    {
      id: 'a3',
      sender: 'Kunde Y',
      subject: 'Angebot angenommen',
      content: 'Danke für die Übersendung des Orientierungsangebots. Ich möchte dieses Angebot gerne annehmen und mit Ihnen den Umzug durchführen. Mit besten Grüßen.',
      missing: [],
      issues: [],
      isAcceptance: true
    }
  ];

  const wichtig = [
    {
      id: 'w1',
      sender: 'Buchhaltung',
      subject: 'Zahlungserinnerung / Mahnung',
      content: 'Sehr geehrte Damen und Herren, im Anhang erhalten Sie unsere Mahnung vom 21.07.2026. Mit freundlichen Grüßen X',
    }
  ];`;

const newState = `  const [anfragen, setAnfragen] = useState<any[]>([]);
  const [wichtig, setWichtig] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    async function loadInbox() {
      setIsLoading(true);
      try {
        const res = await fetch('/api/ai/analyze-inbox');
        if (res.ok) {
          const data = await res.json();
          if (data.anfragen) setAnfragen(data.anfragen);
          if (data.wichtig) setWichtig(data.wichtig);
        }
      } catch (e) {
        console.error("Failed to load inbox", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadInbox();
  }, []);`;

code = code.replace(oldArrays, newState);

// Also let's replace "Vor 15 Min" with {item.timeAgo || 'Vor 15 Min'} and similar for others
code = code.replace(/<span className="text-xs text-slate-400 font-medium">Vor 15 Min<\/span>/g, '<span className="text-xs text-slate-400 font-medium">{item.timeAgo || "Vor 15 Min"}</span>');
code = code.replace(/<span className="text-xs text-slate-400 font-medium">Vor 2 Std<\/span>/g, '<span className="text-xs text-slate-400 font-medium">{item.timeAgo || "Vor 2 Std"}</span>');

// Replace static "Enthält Mahnung..." with {item.analysis || ...}
code = code.replace(/Enthält Mahnung vom 21\.07\.2026\. Handlungsbedarf!/g, '{item.analysis || "Enthält Mahnung. Handlungsbedarf!"}');

// Import useEffect from React if it's not already imported
if (!code.includes('useEffect')) {
    code = code.replace(/import React, \{ useState \} from 'react';/, "import React, { useState, useEffect } from 'react';");
}

fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
