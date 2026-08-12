const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target = `  const [composeBody, setComposeBody] = useState('');`;

const replacement = `  const [composeBody, setComposeBody] = useState('');
  
  // SIGNATURE STATE
  const SIGNATURES_KEY = 'outlook_signatures_v1';
  const [signatures, setSignatures] = useState<any[]>([]);
  const [selectedSignatureId, setSelectedSignatureId] = useState<string>('');
  const [showSignatureManager, setShowSignatureManager] = useState(false);
  const [editingSignature, setEditingSignature] = useState<any | null>(null);

  useEffect(() => {
    get(SIGNATURES_KEY).then(saved => {
      if (saved) {
        setSignatures(saved);
        if (saved.length > 0) setSelectedSignatureId(saved[0].id);
      } else {
        const ls = localStorage.getItem(SIGNATURES_KEY);
        if (ls) {
          try {
            const parsed = JSON.parse(ls);
            setSignatures(parsed);
            if (parsed.length > 0) setSelectedSignatureId(parsed[0].id);
          } catch(e) {}
        }
      }
    });
  }, []);

  useEffect(() => {
    if (signatures.length > 0) {
      set(SIGNATURES_KEY, signatures).catch(console.error);
      localStorage.setItem(SIGNATURES_KEY, JSON.stringify(signatures));
    }
  }, [signatures]);`;

code = code.replace(target, replacement);

// Also add import for ReactQuill if it's missing
if (!code.includes("import ReactQuill from 'react-quill';")) {
  code = code.replace(
    "import DOMPurify from 'dompurify';",
    "import DOMPurify from 'dompurify';\nimport ReactQuill from 'react-quill';\nimport 'react-quill/dist/quill.snow.css';"
  );
}

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
