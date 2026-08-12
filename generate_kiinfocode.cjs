const fs = require('fs');
const path = require('path');

const outputFile = 'KIINFOcode';
const directoriesToScan = ['src', 'public'];
const rootFilesToInclude = ['server.ts', 'package.json', 'vite.config.ts', 'index.html', 'tsconfig.json', 'tailwind.config.js', 'postcss.config.js'];

let result = '';

function scanDir(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            scanDir(fullPath);
        } else {
            if (!fullPath.endsWith('.png') && !fullPath.endsWith('.jpg') && !fullPath.endsWith('.jpeg') && !fullPath.endsWith('.ico') && !fullPath.endsWith('.svg')) {
                try {
                    const content = fs.readFileSync(fullPath, 'utf8');
                    result += `\n\n================================================================================\n`;
                    result += `FILE: ${fullPath}\n`;
                    result += `================================================================================\n\n`;
                    result += content;
                } catch (e) {
                    console.error("Could not read " + fullPath);
                }
            }
        }
    }
}

for (const dir of directoriesToScan) {
    scanDir(dir);
}

for (const file of rootFilesToInclude) {
    if (fs.existsSync(file)) {
        try {
            const content = fs.readFileSync(file, 'utf8');
            result += `\n\n================================================================================\n`;
            result += `FILE: ${file}\n`;
            result += `================================================================================\n\n`;
            result += content;
        } catch (e) {
            console.error("Could not read " + file);
        }
    }
}

fs.writeFileSync(outputFile, result);
console.log('KIINFOcode generated successfully.');
