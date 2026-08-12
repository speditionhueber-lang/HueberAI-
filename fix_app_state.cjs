const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(/<"ai" \| "manual">/g, '<"ai" | "manual" | "import">');
app = app.replace(/<"manual" \| "ai">/g, '<"manual" | "ai" | "import">');
fs.writeFileSync('src/App.tsx', app);

let modal = fs.readFileSync('src/components/EditCustomerModal.tsx', 'utf8');
modal = modal.replace(/alternativAdresse\.plz/g, "alternativAdresse['plz' as keyof typeof alternativAdresse]");
modal = modal.replace(/alternativAdresse\.ort/g, "alternativAdresse['ort' as keyof typeof alternativAdresse]");
fs.writeFileSync('src/components/EditCustomerModal.tsx', modal);

