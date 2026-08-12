const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const loginCode = `  const loginWithMicrosoft = () => {
      const clientId = 'YOUR_MS_CLIENT_ID'; // Replace with actual client ID
      const scopes = 'User.Read Mail.Read Calendars.Read';
      const authUrl = \`https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=\${clientId}&response_type=token&redirect_uri=\${encodeURIComponent(window.location.origin)}&scope=\${encodeURIComponent(scopes)}\`;
      const width = 600;
      const height = 600;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      window.open(authUrl, 'Microsoft Login', \`width=\${width},height=\${height},left=\${left},top=\${top}\`);
      
      // Simulate login for preview
      setTimeout(() => {
          setIsLoggedIn(true);
          localStorage.setItem('outlook_logged_in', 'true');
      }, 1000);
  };
`;

code = code.replace(/  \/\/ MAIL STATE/, loginCode + '\n  // MAIL STATE');

code = code.replace(/onClick=\{\(\) => \{ setIsLoggedIn\(true\); localStorage\.setItem\('outlook_logged_in', 'true'\); \}\}/g, "onClick={loginWithMicrosoft}");

const oldHeaderLoginBtn = `onClick={() => {
                      const newVal = !isLoggedIn;
                      setIsLoggedIn(newVal);
                      localStorage.setItem('outlook_logged_in', String(newVal));
                  }}`;

const newHeaderLoginBtn = `onClick={() => {
                      if (isLoggedIn) {
                          setIsLoggedIn(false);
                          localStorage.setItem('outlook_logged_in', 'false');
                          localStorage.removeItem('ms_graph_access_token');
                      } else {
                          loginWithMicrosoft();
                      }
                  }}`;

code = code.replace(oldHeaderLoginBtn, newHeaderLoginBtn);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
