const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const routeCode = `
app.get('/api/download/kiinfocode', (req, res) => {
  const filePath = path.join(process.cwd(), 'KIINFOcode');
  if (fs.existsSync(filePath)) {
    res.download(filePath, 'KIINFOcode.txt');
  } else {
    res.status(404).send('KIINFOcode file not found');
  }
});
`;

if (!code.includes('/api/download/kiinfocode')) {
  code = code.replace(
    "app.get('/api/config', (req, res) => {",
    routeCode + "\napp.get('/api/config', (req, res) => {"
  );
  fs.writeFileSync('server.ts', code);
  console.log("Route added");
} else {
  console.log("Route already exists");
}
