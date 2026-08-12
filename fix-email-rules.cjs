const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// 1. We need to add a GW symbol check in the UI list.
// Find the place where the mail item in the list is rendered.
const mailItemAnchor = `                              {matchedCust && (
                                <span className="inline-flex items-center px-1.5 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded border border-indigo-200" title={\`Kunde in DB: \${matchedCust.name}\`}>
                                  <User className="w-3 h-3 text-indigo-600 mr-0.5" />
                                  <span>Kunde DB</span>
                                </span>
                              )}`;

const isGwEmail = `const senderEmailLower = (mail.senderEmail || '').toLowerCase();
                    const senderNameLower = (mail.senderName || '').toLowerCase();
                    const isGw = senderEmailLower.includes('gw-world.com') || senderNameLower.includes('gebrüder weiss') || senderEmailLower === 'semra.woldan@gw-world.com';`;

const gwSpanList = `{isGw && (
                                <span className="inline-flex items-center px-1.5 py-0.5 bg-orange-100 text-orange-800 text-[10px] font-bold rounded border border-orange-200" title="Gebrüder Weiss">
                                  <span className="font-extrabold mr-1">GW</span>
                                </span>
                              )}`;

code = code.replace(
  `                    const hasCalMatch = checkEmailCalendarMatch(mail, calendarEvents);

                    return (`,
  `                    const hasCalMatch = checkEmailCalendarMatch(mail, calendarEvents);
                    ${isGwEmail}

                    return (`
);

code = code.replace(mailItemAnchor, mailItemAnchor + "\n                              " + gwSpanList);

// 2. We need to add it to the Reading Pane as well
const readingPaneAnchor = `                              {matchedCust && (
                                <span className="inline-flex items-center px-2 py-0.5 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-md border border-indigo-200" title={\`Kunde in DB: \${matchedCust.name}\`}>
                                  <User className="w-3.5 h-3.5 text-indigo-600 mr-1" />
                                  <span>Kunde DB</span>
                                </span>
                              )}`;
                              
const readingIsGw = `                const senderEmailLowerRP = (selectedEmail.senderEmail || '').toLowerCase();
                const senderNameLowerRP = (selectedEmail.senderName || '').toLowerCase();
                const isGwRP = senderEmailLowerRP.includes('gw-world.com') || senderNameLowerRP.includes('gebrüder weiss') || senderEmailLowerRP === 'semra.woldan@gw-world.com';`;

const gwSpanPane = `{isGwRP && (
                                <span className="inline-flex items-center px-2 py-0.5 bg-orange-100 text-orange-800 text-xs font-bold rounded-md border border-orange-200" title="Gebrüder Weiss">
                                  <span className="font-extrabold mr-1">GW</span>
                                </span>
                              )}`;
                              
code = code.replace(
  `                const hasCalMatch = checkEmailCalendarMatch(selectedEmail, calendarEvents);

                return (`,
  `                const hasCalMatch = checkEmailCalendarMatch(selectedEmail, calendarEvents);
                ${readingIsGw}

                return (`
);
code = code.replace(readingPaneAnchor, readingPaneAnchor + "\n                              " + gwSpanPane);


// 3. Update the categorizer
const categorizerHelper = `
  // Local Category Helper
  const getLocalCategory = (m: any, custs: Customer[], events: CalendarEvent[], rules: any): EmailCategoryType => {
    const senderEmail = (m.senderEmail || m.from?.emailAddress?.address || '').toLowerCase();
    const senderName = (m.senderName || m.from?.emailAddress?.name || '').toLowerCase();
    const recipientEmail = (m.recipientEmail || m.toRecipients?.[0]?.emailAddress?.address || '').toLowerCase();
    const subject = (m.subject || '').toLowerCase();
    const body = (m.preview || m.bodyPreview || m.body || '').toLowerCase();
    
    // GW Rule (Rule 4)
    if (senderEmail.includes('gw-world.com') || senderName.includes('gebrüder weiss') || senderEmail === 'semra.woldan@gw-world.com') {
      if (rules[senderEmail]) return rules[senderEmail];
      return 'Sonstige';
    }

    // 1. User Rules have highest priority
    if (rules[senderEmail]) {
        return rules[senderEmail];
    }
    
    // 2. Spam
    if (subject.includes('*****spam*****')) return 'Junk';
    
    // 3. Rule 3: Website Contact
    if (senderName === 'website contact') return 'Kunden';
    
    // 4. Rule 2: Termin vereinbart
    if (subject.includes('besichtigungstermin vereinbart') || body.includes('besichtigungstermin vereinbart') || subject.includes('termin vereinbart') || body.includes('termin vereinbart')) {
        return 'Kunden';
    }
    
    // 5. Rule 1: Kunde DB / Termin DB
    const mockMail = { senderEmail, senderName, subject, preview: body };
    const hasCustomerMatch = !!findCustomerForEmail(mockMail as any, custs);
    const hasCalendarMatch = !!checkEmailCalendarMatch(mockMail as any, events);
    if (hasCustomerMatch || hasCalendarMatch) return 'Kunden';

    // 6. Wichtig Check
    const textToSearch = \`\${subject} \${senderEmail} \${senderName} \${body}\`;
    const wichtigKeywords = ['mahnung', 'rechnung', 'schaden', 'klage', 'dokument', 'strafe', 'summe', 'förderung', 'abgabe', 'streitfall', 'unfall', 'vermietung', 'verpachtung'];
    const wichtigSenders = ['ams', 'finanzamt', 'gebietskrankenkasse', 'ögk', 'bauamt', 'polizei', 'rechtsanwalt', 'steuerberater', 'arbeiterkammer', 'lager', 'strafamt', 'unternehmensportal', 'statistik austria', 'unternehmensberatung'];
    
    if (wichtigKeywords.some(kw => textToSearch.includes(kw)) || wichtigSenders.some(s => textToSearch.includes(s))) {
        return 'Wichtig';
    }
    
    return m.category && m.category !== 'Allgemein' ? m.category : 'Sonstige';
  };
`;

code = code.replace("  const getEmailThreadForSelectedEmail", categorizerHelper + "\n  const getEmailThreadForSelectedEmail");

// Apply to fetch logic
const oldFetchCategorizer = `              let category: EmailCategoryType = 'Allgemein';
              
              const isCustomerEmail = customers.some(c => 
                 (c.email && c.email.toLowerCase() === senderEmail.toLowerCase()) || 
                 (c.email && c.email.toLowerCase() === recipientEmail.toLowerCase()) ||
                 (c.name && senderNameStr.toLowerCase().includes(c.name.toLowerCase().split(' ')[0]))
              );

              if (subject.includes('*****SPAM*****')) {
                 category = 'Junk';
              } else if (senderRules[senderEmail.toLowerCase()]) {
                 category = senderRules[senderEmail.toLowerCase()];
              } else if (isCustomerEmail) {
                 category = 'Kunden';
              } else {
                 const wichtigKeywords = ['mahnung', 'rechnung', 'schaden', 'klage', 'dokument', 'strafe', 'summe', 'förderung', 'abgabe', 'streitfall', 'unfall', 'vermietung', 'verpachtung'];
                 const wichtigSenders = ['ams', 'finanzamt', 'gebietskrankenkasse', 'ögk', 'bauamt', 'polizei', 'rechtsanwalt', 'steuerberater', 'arbeiterkammer', 'lager', 'strafamt', 'unternehmensportal', 'statistik austria', 'unternehmensberatung'];
                 
                 const textToSearch = (subject + ' ' + senderEmail + ' ' + senderNameStr + ' ' + textBody).toLowerCase();
                 const isWichtig = wichtigKeywords.some(kw => textToSearch.includes(kw)) || wichtigSenders.some(s => textToSearch.includes(s));
                 
                 if (isWichtig) {
                    category = 'Wichtig';
                 }
              }`;

const newFetchCategorizer = `              const mockM = { senderEmail, senderName: senderNameStr, recipientEmail, subject, preview: textBody };
              let category = getLocalCategory(mockM, customers, calendarEvents, senderRules);`;
              
code = code.replace(oldFetchCategorizer, newFetchCategorizer);


// Re-run categorization on existing emails whenever customers or rules change
const effectHook = `  useEffect(() => {
    Promise.all([
      get(EMAILS_KEY),
      get(EVENTS_KEY)
    ]).then(([savedEmails, savedEvents]) => {`;
    
const newEffectHook = `  useEffect(() => {
    // Optional: Re-categorize local emails on load
    const savedRulesJson = localStorage.getItem('email_sender_rules');
    const senderRules = savedRulesJson ? JSON.parse(savedRulesJson) : {};
    
    Promise.all([
      get(EMAILS_KEY),
      get(EVENTS_KEY)
    ]).then(([savedEmails, savedEvents]) => {
      let loadedEvents = savedEvents || [];
      if (savedEmails && savedEmails.length > 0) {
         const recategorized = savedEmails.map((m: any) => ({
            ...m,
            category: getLocalCategory(m, customers, loadedEvents, senderRules)
         }));
         setEmails(recategorized);
      } else {`;
      
// Wait, we need to handle the case correctly so we don't break the promise block
// Let's do it safely
