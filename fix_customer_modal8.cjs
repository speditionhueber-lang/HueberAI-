const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /        \) : \([\s\S]*?function RechnerTab/m;
const match = code.match(regex);
if (match) {
  console.log("Found regex, matching from:", match[0].substring(0, 50));
} else {
  console.log("Could not find regex");
}
