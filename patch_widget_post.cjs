const fs = require('fs');
let code = fs.readFileSync('src/components/AIAssistantWidget.tsx', 'utf8');

const oldFetch = `        const res = await fetch('/api/ai/analyze-inbox');
        if (res.ok) {
          const data = await res.json();
          if (data.anfragen) setAnfragen(data.anfragen);
          if (data.wichtig) setWichtig(data.wichtig);
        }`;

const newFetch = `        const token = localStorage.getItem('ms_graph_access_token');
        let emailsPayload = [];
        let calendarPayload = [];

        if (token) {
           try {
             // Fetch real emails
             const mailRes = await fetch('https://graph.microsoft.com/v1.0/me/messages?$top=10&$orderby=receivedDateTime DESC', {
               headers: { Authorization: \`Bearer \${token}\` }
             });
             if (mailRes.ok) {
                const mailData = await mailRes.json();
                emailsPayload = mailData.value.map((m: any) => ({
                   id: m.id,
                   sender: m.from?.emailAddress?.name || m.from?.emailAddress?.address || 'Unbekannt',
                   subject: m.subject || 'Kein Betreff',
                   content: m.bodyPreview || '',
                   received: m.receivedDateTime
                }));
             }
             
             // Fetch today's calendar events
             const now = new Date();
             const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
             const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
             const calRes = await fetch(\`https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=\${start.toISOString()}&endDateTime=\${end.toISOString()}&$top=10\`, {
               headers: { Authorization: \`Bearer \${token}\` }
             });
             if (calRes.ok) {
                const calData = await calRes.json();
                calendarPayload = calData.value.map((e: any) => ({
                   subject: e.subject,
                   start: e.start?.dateTime,
                   end: e.end?.dateTime
                }));
             }
           } catch (graphError) {
             console.error("Failed to fetch graph data", graphError);
           }
        }

        const res = await fetch('/api/ai/analyze-inbox', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ emails: emailsPayload, events: calendarPayload })
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.anfragen) setAnfragen(data.anfragen);
          if (data.wichtig) setWichtig(data.wichtig);
        }`;

code = code.replace(oldFetch, newFetch);
fs.writeFileSync('src/components/AIAssistantWidget.tsx', code);
