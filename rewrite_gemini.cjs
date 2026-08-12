const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Replace ai.models.generateContent({ with ai.interactions.create({
code = code.replace(/ai\.models\.generateContent\(\{/g, 'ai.interactions.create({');

// Replace contents: with input:
code = code.replace(/contents:/g, 'input:');

// Replace model: 'gemini-1.5-flash' with model: 'gemini-3.6-flash'
code = code.replace(/model: 'gemini-1.5-flash'/g, "model: 'gemini-3.6-flash'");

// Replace response.text with response.output_text
code = code.replace(/response\.text/g, 'response.output_text');

fs.writeFileSync('server.ts', code);
