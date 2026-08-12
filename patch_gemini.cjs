const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Replace inlineData for images
code = code.replace(/inlineData:\s*\{\s*mimeType:\s*([^,]+),\s*data:\s*([^}]+)\s*\}/g, 'type: "image", mime_type: $1, data: $2');

// Replace { text: ... } in array to { type: "text", text: ... }
code = code.replace(/\{\s*text:/g, '{ type: "text", text:');

// Remove config blocks that have responseMimeType
code = code.replace(/,\s*config:\s*\{\s*responseMimeType:\s*'application\/json',?\s*\}/g, '');

fs.writeFileSync('server.ts', code);
