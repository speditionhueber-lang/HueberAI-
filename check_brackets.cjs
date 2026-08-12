const fs = require('fs');
const code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');
let depth = 0;
for (let i = 0; i < code.length; i++) {
  if (code[i] === '{') depth++;
  if (code[i] === '}') depth--;
}
console.log("Curly depth:", depth);

depth = 0;
for (let i = 0; i < code.length; i++) {
  if (code[i] === '(') depth++;
  if (code[i] === ')') depth--;
}
console.log("Paren depth:", depth);

depth = 0;
let inTag = false;
let tagDepth = 0;
// naive tag depth
for (let i = 0; i < code.length; i++) {
  if (code[i] === '<' && code[i+1] !== ' ' && code[i+1] !== '=') {
    if (code[i+1] === '/') tagDepth--;
    else tagDepth++;
  }
}
console.log("Naive Tag depth:", tagDepth);
