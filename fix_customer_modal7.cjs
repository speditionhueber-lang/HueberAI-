const fs = require('fs');
let lines = fs.readFileSync('src/App.tsx', 'utf8').split('\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('{/* Mobile Customer Select Modal */}')) {
    // Check line above
    if (lines[i-1] && lines[i-1].includes('</div>')) {
      lines.splice(i-1, 1);
      console.log('Removed div before modal');
    }
    break;
  }
}

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('function RechnerTab()')) {
    // Go up to AnimatePresence
    for(let j=i-1; j>0; j--) {
      if (lines[j].includes('</AnimatePresence>')) {
        // insert </div> below
        lines.splice(j+1, 0, '    </div>');
        console.log('Added div after modal');
        break;
      }
    }
    break;
  }
}

fs.writeFileSync('src/App.tsx', lines.join('\n'));
