const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix 1: Add state declarations
const declarations = `  const [editPDFType, setEditPDFType] = useState<'orientierung' | 'anzahlung' | 'rechnung' | 'lieferschein' | null>(null);
  const [editLieferscheinJob, setEditLieferscheinJob] = useState<any>(null);
  const [editLieferscheinWorkers, setEditLieferscheinWorkers] = useState<any[]>([]);
  const [editLieferscheinNote, setEditLieferscheinNote] = useState<string>('');`;
code = code.replace(/  const \[editPDFType, setEditPDFType\] = useState\<'orientierung' \| 'anzahlung' \| 'rechnung' \| null\>\(null\);/, declarations);

// Fix 2: fix download -> save
code = code.replace(/generateLieferscheinPDF\([\s\S]*?'download'/g, (match) => match.replace("'download'", "'save'"));

fs.writeFileSync('src/App.tsx', code);
