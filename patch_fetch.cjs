const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const syncFunctionReplacement = `
  const syncWithGraph = async () => {
    const token = localStorage.getItem('ms_graph_access_token');
    if (!token) return;
    
    setIsSyncing(true);
    try {
      // Fetch Emails
      const mailRes = await fetch('https://graph.microsoft.com/v1.0/me/messages?$top=50&$orderby=receivedDateTime DESC', {
        headers: { Authorization: \`Bearer \${token}\` }
      });
      if (mailRes.ok) {
        const mailData = await mailRes.json();
        const mappedEmails = mailData.value.map((m: any) => ({
          id: m.id,
          folder: 'inbox',
          senderName: m.from?.emailAddress?.name || 'Unbekannt',
          senderEmail: m.from?.emailAddress?.address || '',
          recipientEmail: m.toRecipients?.[0]?.emailAddress?.address || '',
          subject: m.subject || '(Ohne Betreff)',
          body: m.bodyPreview || '',
          timestamp: m.receivedDateTime,
          isRead: m.isRead,
          category: 'Allgemein'
        }));
        setEmails(mappedEmails);
      }

      // Fetch Calendar Events (Next 30 days)
      const now = new Date();
      const end = new Date();
      end.setDate(end.getDate() + 30);
      const startStr = now.toISOString();
      const endStr = end.toISOString();
      
      const calRes = await fetch(\`https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=\${startStr}&endDateTime=\${endStr}&$top=100&$orderby=start/dateTime\`, {
        headers: { Authorization: \`Bearer \${token}\` }
      });
      
      if (calRes.ok) {
        const calData = await calRes.json();
        const mappedEvents = calData.value.map((e: any) => ({
          id: e.id,
          title: e.subject || 'Termin',
          date: e.start.dateTime.substring(0, 10),
          time: new Date(e.start.dateTime + 'Z').toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'}),
          type: 'customer',
          status: 'confirmed',
          customerName: e.organizer?.emailAddress?.name || '',
          location: e.location?.displayName || ''
        }));
        setCalendarEvents(mappedEvents);
      }
      
      setLastSync(new Date());
    } catch (e) {
      console.error('Error fetching from Graph API:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      syncWithGraph();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    const handleToken = () => {
      setIsLoggedIn(true);
      syncWithGraph();
    };
`;

code = code.replace(/  useEffect\(\(\) => \{\n    const handleToken = \(\) => \{\n      setIsLoggedIn\(true\);\n    \};\n/, syncFunctionReplacement);

const manualSyncReplacement = `
                  onClick={() => {
                    setManualSyncing(true);
                    syncWithGraph().finally(() => setManualSyncing(false));
                  }}
`;

code = code.replace(/                  onClick=\{\(\) => \{\n                    setManualSyncing\(true\);\n                    setTimeout\(\(\) => \{\n                      setManualSyncing\(false\);\n                      setLastSync\(new Date\(\)\);\n                    \}, 1500\);\n                  \}\}/, manualSyncReplacement);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
