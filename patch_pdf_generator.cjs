const fs = require('fs');
let code = fs.readFileSync('src/lib/pdf-generator.ts', 'utf8');

code = code.replace(/return \{ pdfOutput: null, filename \};/g, "return { pdfOutput: null, filename, dataUrl: doc.output('dataurlstring') };");
code = code.replace(/return \{ pdfOutput: doc\.output\('blob' as any\), filename \};/g, "return { pdfOutput: doc.output('blob' as any), filename, dataUrl: doc.output('dataurlstring') };");

fs.writeFileSync('src/lib/pdf-generator.ts', code);
