const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

if (!code.includes("import { get, set } from 'idb-keyval';")) {
  code = code.replace(
    "import React, { useState, useEffect } from 'react';",
    "import React, { useState, useEffect } from 'react';\nimport { get, set } from 'idb-keyval';"
  );
}

const oldState = `  const [emails, setEmails] = useState<EmailMessage[]>(() => {
    const saved = localStorage.getItem(EMAILS_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem(EVENTS_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date>(new Date());

  // Save to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem(EMAILS_KEY, JSON.stringify(emails));
  }, [emails]);

  useEffect(() => {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(calendarEvents));
  }, [calendarEvents]);`;

const newState = `  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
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
  }, []);

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date>(new Date());

  // Save to idb whenever it changes
  useEffect(() => {
    if (dataLoaded) {
      set(EMAILS_KEY, emails).catch(console.error);
      if (localStorage.getItem(EMAILS_KEY)) localStorage.removeItem(EMAILS_KEY);
    }
  }, [emails, dataLoaded]);

  useEffect(() => {
    if (dataLoaded) {
      set(EVENTS_KEY, calendarEvents).catch(console.error);
      if (localStorage.getItem(EVENTS_KEY)) localStorage.removeItem(EVENTS_KEY);
    }
  }, [calendarEvents, dataLoaded]);`;

code = code.replace(oldState, newState);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
