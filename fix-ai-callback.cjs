const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const anchor = `                setEmails(currentEmails => {
                  return currentEmails.map(email => {
                    if (categoryMap[email.id]) {
                      return { ...email, category: categoryMap[email.id] };
                    }
                    return email;
                  });
                });`;

const newCode = `                // Re-load senderRules to ensure we don't overwrite manual rules
                const savedRulesJson = localStorage.getItem('email_sender_rules');
                const senderRules = savedRulesJson ? JSON.parse(savedRulesJson) : {};
                
                setEmails(currentEmails => {
                  return currentEmails.map(email => {
                    if (categoryMap[email.id]) {
                      const senderEmail = (email.senderEmail || '').toLowerCase();
                      const senderName = (email.senderName || '').toLowerCase();
                      
                      // DO NOT OVERWRITE if there's a manual rule
                      if (senderRules[senderEmail]) return email;
                      
                      // DO NOT OVERWRITE GW Rule
                      if (senderEmail.includes('gw-world.com') || senderName.includes('gebrüder weiss') || senderEmail === 'semra.woldan@gw-world.com') return email;
                      
                      // DO NOT OVERWRITE if already Kunden or Wichtig by local logic (meaning strict rules matched)
                      if (email.category === 'Kunden' || email.category === 'Wichtig') return email;
                      
                      return { ...email, category: categoryMap[email.id] };
                    }
                    return email;
                  });
                });`;

code = code.replace(anchor, newCode);
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
