const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const loadEffect = `  useEffect(() => {
    Promise.all([
      get(EMAILS_KEY),
      get(EVENTS_KEY)
    ]).then(([savedEmails, savedEvents]) => {
      if (savedEmails) setEmails(savedEmails);
      else {
         const ls = localStorage.getItem(EMAILS_KEY);
         if (ls) { try { setEmails(JSON.parse(ls)); } catch(e) {} }
      }
      if (savedEvents) setCalendarEvents(savedEvents);
      else {
         const ls = localStorage.getItem(EVENTS_KEY);
         if (ls) { try { setCalendarEvents(JSON.parse(ls)); } catch(e) {} }
      }
      setDataLoaded(true);
    });
  }, []);`;

const newLoadEffect = `  useEffect(() => {
    Promise.all([
      get(EMAILS_KEY),
      get(EVENTS_KEY)
    ]).then(([savedEmails, savedEvents]) => {
      let evts = savedEvents;
      if (!evts) {
         const ls = localStorage.getItem(EVENTS_KEY);
         if (ls) { try { evts = JSON.parse(ls); } catch(e) {} }
      }
      if (evts) setCalendarEvents(evts);

      let ems = savedEmails;
      if (!ems) {
         const ls = localStorage.getItem(EMAILS_KEY);
         if (ls) { try { ems = JSON.parse(ls); } catch(e) {} }
      }
      
      if (ems && ems.length > 0) {
         const savedRulesJson = localStorage.getItem('email_sender_rules');
         const senderRules = savedRulesJson ? JSON.parse(savedRulesJson) : {};
         // Re-apply categories to ensure they are up to date with DB and rules
         const updatedEms = ems.map((m: any) => ({
             ...m,
             category: getLocalCategory(m, customers, evts || [], senderRules)
         }));
         setEmails(updatedEms);
      }
      
      setDataLoaded(true);
    });
  }, [customers]); // Add customers to dependency array so it updates when customers are loaded`;

code = code.replace(loadEffect, newLoadEffect);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
