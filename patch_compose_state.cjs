const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

if (!code.includes('const [composeQuoted')) {
  code = code.replace(
    "const [composeBody, setComposeBody] = useState('');",
    "const [composeBody, setComposeBody] = useState('');\n  const [composeQuoted, setComposeQuoted] = useState('');"
  );
  fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
}
