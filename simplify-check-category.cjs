const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const oldCheck = `  const checkEmailCategory = (e: EmailMessage, cat: string) => {
    if (cat === 'Alle') {
        return e.category !== 'Junk';
    } else if (cat === 'Wichtig') {
        if (e.category === 'Junk' || e.category === 'Kunden') return false;
        
        // Use pre-assigned category if available
        if (e.category === 'Wichtig' || e.category === 'Rechnung') return true;

        // Fallback calculation for older emails
        const wichtigKeywords = ['mahnung', 'rechnung', 'schaden', 'klage', 'dokument', 'strafe', 'summe', 'förderung', 'abgabe', 'streitfall', 'unfall', 'vermietung', 'verpachtung'];
        const wichtigSenders = ['ams', 'finanzamt', 'gebietskrankenkasse', 'ögk', 'bauamt', 'polizei', 'rechtsanwalt', 'steuerberater', 'arbeiterkammer', 'lager', 'strafamt', 'unternehmensportal', 'statistik austria', 'unternehmensberatung'];
        
        const text = (e.subject + ' ' + e.body + ' ' + e.senderName + ' ' + e.senderEmail).toLowerCase();
        const isWichtig = wichtigKeywords.some(kw => text.includes(kw)) || wichtigSenders.some(s => text.includes(s));
        return isWichtig;
    } else if (cat === 'Junk') {
        return e.category === 'Junk';
    } else if (cat === 'Kunden') {
        if (e.category === 'Kunden' || e.category === 'Anfrage' || e.category === 'Auftrag') return true;
        // Fallback for older emails: check against customers
        const isCustomerEmail = customers.some(c => 
           (c.email && c.email.toLowerCase() === e.senderEmail.toLowerCase()) || 
           (c.email && c.email.toLowerCase() === e.recipientEmail.toLowerCase()) ||
           (c.name && e.senderName.toLowerCase().includes(c.name.toLowerCase().split(' ')[0]))
        );
        return isCustomerEmail;
    } else if (cat === 'Sonstige') {
        if (e.category === 'Junk' || e.category === 'Kunden' || e.category === 'Anfrage' || e.category === 'Auftrag' || e.category === 'Wichtig') return false;
        return !checkEmailCategory(e, 'Wichtig') && !checkEmailCategory(e, 'Kunden');
    }
    return false;
  };`;

const newCheck = `  const checkEmailCategory = (e: EmailMessage, cat: string) => {
    if (cat === 'Alle') {
        return e.category !== 'Junk';
    }
    return e.category === cat || 
           (cat === 'Kunden' && (e.category === 'Anfrage' || e.category === 'Auftrag')) || 
           (cat === 'Wichtig' && e.category === 'Rechnung');
  };`;
  
code = code.replace(oldCheck, newCheck);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
