const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const newLoginMethod = `  const loginWithMicrosoft = async () => {
      try {
        const res = await fetch('/api/config');
        const config = await res.json();
        const clientId = config.azureClientId;
        const tenantId = config.azureTenantId || 'common';
        
        if (!clientId) {
            alert('Keine Azure Client ID konfiguriert.');
            return;
        }

        const scopes = 'User.Read Mail.Read Calendars.Read';
        const authUrl = \`https://login.microsoftonline.com/\${tenantId}/oauth2/v2.0/authorize?client_id=\${clientId}&response_type=token&redirect_uri=\${encodeURIComponent(window.location.origin)}&scope=\${encodeURIComponent(scopes)}\`;
        const width = 600;
        const height = 600;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        window.open(authUrl, 'Microsoft Login', \`width=\${width},height=\${height},left=\${left},top=\${top}\`);
      } catch (e) {
          console.error("Failed to load config:", e);
          alert('Fehler beim Laden der Konfiguration.');
      }
  };`;

code = code.replace(/  const loginWithMicrosoft = async \(\) => \{[\s\S]*?  \};\n/, newLoginMethod + '\n');
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
