const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const helper = `
function parseGeminiJson(output) {
  if (!output) return {};
  const match = output.match(/\`\`\`json\s*([\s\S]*?)\s*\`\`\`/);
  if (match) {
    try { return JSON.parse(match[1]); } catch(e) {}
  }
  const match2 = output.match(/([\\{\\[][\\s\\S]*[\\}\\]])/);
  if (match2) {
    try { return JSON.parse(match2[1]); } catch(e) {}
  }
  try { return JSON.parse(output); } catch(e) {}
  return {};
}
`;

if (!code.includes('parseGeminiJson')) {
   code = code.replace(/const app = express\(\);/, helper + '\nconst app = express();');
}

// Replace JSON.parse(response.output_text || '{}') with parseGeminiJson(response.output_text)
code = code.replace(/JSON\.parse\(response\.output_text \|\| '\{\}'\)/g, 'parseGeminiJson(response.output_text)');

fs.writeFileSync('server.ts', code);
