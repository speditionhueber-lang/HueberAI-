const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const newEndpoint = `
// API: Workspace AI Chat
app.post('/api/ai/chat', async (req, res) => {
  const { messages, customers } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array is required' });
  }
  try {
    const ai = getGeminiClient();
    
    // Provide a system instruction with context about the company
    let prompt = "Du bist der KI-Assistent der Spedition Hueber (Spezialist für Umzüge in Innsbruck/Tirol).\\n";
    prompt += "Du hilfst dem Disponenten/Geschäftsführer. Sei professionell, hilfsbereit und antworte auf Deutsch.\\n";
    
    if (customers && customers.length > 0) {
      prompt += \`Aktuell gibt es \${customers.length} Kunden im System. Einige Beispiele: \${customers.slice(0, 3).map(c => c.name).join(', ')}.\\n\`;
    }
    
    prompt += "\\nGesprächsverlauf:\\n";
    messages.forEach(m => {
       prompt += \`\${m.role === 'user' ? 'Disponent' : 'Assistent'}: \${m.content}\\n\`;
    });
    prompt += "Assistent: ";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    res.json({ text: response.text });
  } catch (error) {
    console.error('Workspace AI Chat failed:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

// -----------------------------------------------------------------
`;

code = code.replace(/\/\/ -----------------------------------------------------------------\n\/\/ Serve Frontend App/, newEndpoint + '// Serve Frontend App');
fs.writeFileSync('server.ts', code);
