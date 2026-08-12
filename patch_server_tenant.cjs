const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const newApiConfig = `app.get('/api/config', (req, res) => {
  res.json({
    azureClientId: process.env.AZURE_CLIENT_ID || '',
    azureTenantId: process.env.AZURE_TENANT_ID || 'common'
  });
});`;

code = code.replace(/app\.get\('\/api\/config', \(req, res\) => \{[\s\S]*?\}\);/, newApiConfig);
fs.writeFileSync('server.ts', code);
