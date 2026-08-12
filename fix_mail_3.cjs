const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

code = code.replace(/AlertCircle\nX \} from/g, 'AlertCircle, X } from');

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
