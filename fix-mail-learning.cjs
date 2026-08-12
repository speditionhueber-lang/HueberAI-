const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const changeCategoryCode = `                                  const savedRulesJson = localStorage.getItem('email_sender_rules');
                                  const senderRules = savedRulesJson ? JSON.parse(savedRulesJson) : {};
                                  senderRules[selectedEmail.senderEmail.toLowerCase()] = cat;
                                  localStorage.setItem('email_sender_rules', JSON.stringify(senderRules));
                                  
                                  setEmails(prev => prev.map(m => m.senderEmail.toLowerCase() === selectedEmail.senderEmail.toLowerCase() ? { ...m, category: cat as EmailCategoryType } : m));`;

const newChangeCategoryCode = `                                  const savedRulesJson = localStorage.getItem('email_sender_rules');
                                  const senderRules = savedRulesJson ? JSON.parse(savedRulesJson) : {};
                                  senderRules[selectedEmail.senderEmail.toLowerCase()] = cat;
                                  localStorage.setItem('email_sender_rules', JSON.stringify(senderRules));
                                  
                                  const oldCat = selectedEmail.category;
                                  
                                  setEmails(prev => prev.map(m => m.senderEmail.toLowerCase() === selectedEmail.senderEmail.toLowerCase() ? { ...m, category: cat as EmailCategoryType } : m));
                                  
                                  // Ask AI to learn from this manual override
                                  fetch('/api/ai/learn-email-rule', {
                                     method: 'POST',
                                     headers: { 'Content-Type': 'application/json' },
                                     body: JSON.stringify({
                                        emailText: (selectedEmail.subject || '') + " " + (selectedEmail.bodyPreview || selectedEmail.preview || selectedEmail.body || ''),
                                        oldCategory: oldCat,
                                        newCategory: cat
                                     })
                                  }).then(r => r.json()).then(data => {
                                     if (data && data.rule) {
                                        const savedLearnedRules = localStorage.getItem('email_learned_rules');
                                        const learnedRules = savedLearnedRules ? JSON.parse(savedLearnedRules) : [];
                                        learnedRules.push(data.rule);
                                        // Keep only last 10 rules to not blow up the prompt
                                        if (learnedRules.length > 10) learnedRules.shift();
                                        localStorage.setItem('email_learned_rules', JSON.stringify(learnedRules));
                                     }
                                  }).catch(e => console.error("Error learning rule:", e));`;

code = code.replace(changeCategoryCode, newChangeCategoryCode);


// Inject learned rules into categorize-emails API call
const categorizeApiCall = `            fetch('/api/ai/categorize-emails', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ emails: newlyAdded })
            }).then(res => res.json()).then(categoryMap => {`;

const newCategorizeApiCall = `            const savedLearnedRules = localStorage.getItem('email_learned_rules');
            const learnedRules = savedLearnedRules ? JSON.parse(savedLearnedRules) : [];
            fetch('/api/ai/categorize-emails', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ emails: newlyAdded, learnedRules })
            }).then(res => res.json()).then(categoryMap => {`;
            
code = code.replace(categorizeApiCall, newCategorizeApiCall);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
