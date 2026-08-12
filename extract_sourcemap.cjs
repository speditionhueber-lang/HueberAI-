const fs = require('fs');
const content = fs.readFileSync('/tmp/App.tsx.raw', 'utf8');
const match = content.match(/sourceMappingURL=data:application\/json;base64,(.*)/);
if (match) {
  const json = Buffer.from(match[1], 'base64').toString('utf8');
  const sourcemap = JSON.parse(json);
  if (sourcemap.sourcesContent && sourcemap.sourcesContent.length > 0) {
    fs.writeFileSync('/tmp/App.tsx.recovered', sourcemap.sourcesContent[0]);
    console.log('Recovered!');
  } else {
    console.log('No sourcesContent');
  }
} else {
  console.log('No sourcemap found');
}
