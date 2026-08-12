const fs = require('fs');

// 1. Fix ChevronLeft in DokumenteTab.tsx
let doc = fs.readFileSync('src/components/DokumenteTab.tsx', 'utf8');
if (!doc.includes('ChevronLeft')) {
  doc = doc.replace(
    "import { FileText, Download, Eye, Clock, User, FileDigit, ReceiptEuro, Plus, Search } from 'lucide-react';",
    "import { FileText, Download, Eye, Clock, User, FileDigit, ReceiptEuro, Plus, Search, ChevronLeft } from 'lucide-react';"
  );
  fs.writeFileSync('src/components/DokumenteTab.tsx', doc);
}

// 2. Fix App.tsx 
let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(/<"manual" | "ai">/g, '<"manual" | "ai" | "import">');
fs.writeFileSync('src/App.tsx', app);

