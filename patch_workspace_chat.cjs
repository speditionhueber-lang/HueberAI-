const fs = require('fs');
let code = fs.readFileSync('src/components/WorkspaceAIChat.tsx', 'utf8');

const oldHandleSend = `  const handleSend = () => {
    if (!input.trim()) return;
    
    const newMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);

    // Mock AI response logic
    setTimeout(() => {
      let aiContent = 'Ich habe deine Anfrage verarbeitet.';
      let actions = undefined;

      const lowerInput = newMsg.content.toLowerCase();
      
      if (lowerInput.includes('termin') && lowerInput.includes('erstelle')) {
        aiContent = 'Gerne! Ich habe den Termin für dich vorbereitet. Soll ich ihn im Kalender speichern?';
        actions = [
          { label: 'Termin speichern', actionType: 'create_event' },
          { label: 'Abbrechen', actionType: 'cancel' }
        ];
      } else if (lowerInput.includes('email') || lowerInput.includes('e-mail')) {
        aiContent = 'Ich habe einen Entwurf für die E-Mail erstellt. Möchtest du ihn ansehen?';
        actions = [
          { label: 'Entwurf ansehen', actionType: 'view_email' }
        ];
      } else if (lowerInput.includes('preis') || lowerInput.includes('rechnung')) {
        aiContent = 'Basierend auf den bisherigen Rechnungen habe ich unsere Preisgestaltung analysiert und gelernt, dass du oft Rabatte für Stammkunden anwendest. Ich werde dies in zukünftigen Orientierungsangeboten automatisch vorschlagen.';
      } else if (lowerInput.includes('kunde')) {
        aiContent = \`Wir haben derzeit \${customers.length} Kunden im System. Suchst du einen bestimmten?\`;
      } else {
         // Generic response utilizing Gemini memory mock
         aiContent = 'Ich habe das analysiert und in meiner Datenbank notiert. Wenn du eine spezifische Anweisung wie "Erstelle einen Termin" hast, sag einfach Bescheid!';
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: aiContent,
        timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
        actions
      }]);
      setIsTyping(false);
    }, 1500);
  };`;

const newHandleSend = `  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    
    const newMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...messages, newMsg],
          customers: customers
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        let actions = undefined;
        const lowerResponse = data.text.toLowerCase();
        
        // Simple logic to parse potential actions from response
        if (lowerResponse.includes('termin') && (lowerResponse.includes('gespeichert') || lowerResponse.includes('soll ich'))) {
           actions = [
             { label: 'Termin bestätigen', actionType: 'create_event' }
           ];
        } else if (lowerResponse.includes('e-mail') || lowerResponse.includes('entwurf')) {
           actions = [
             { label: 'Entwurf ansehen', actionType: 'view_email' }
           ];
        }

        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: data.text,
          timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
          actions
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: 'Fehler bei der Kommunikation mit Gemini API.',
          timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: 'Verbindungsfehler zur KI.',
        timestamp: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
    }
  };`;

code = code.replace(oldHandleSend, newHandleSend);
fs.writeFileSync('src/components/WorkspaceAIChat.tsx', code);
