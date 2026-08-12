const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// Add import
code = code.replace(
  "import { getAccessToken } from '@/src/lib/auth';",
  "import { getAccessToken } from '@/src/lib/auth';\nimport { emitBrainKnowledge } from '@/src/lib/useCompanyBrain';"
);

// Add to the rule learning logic
const oldLearning = `                                        localStorage.setItem('email_learned_rules', JSON.stringify(learnedRules));
                                     }`;

const newLearning = `                                        localStorage.setItem('email_learned_rules', JSON.stringify(learnedRules));
                                        
                                        // Feed the Company Brain
                                        emitBrainKnowledge("Neue E-Mail-Regel gelernt: " + data.rule, 15);
                                     }`;

code = code.replace(oldLearning, newLearning);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
