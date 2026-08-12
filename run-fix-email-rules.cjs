const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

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

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
