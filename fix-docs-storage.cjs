const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

if (!content.includes('localStorage.getItem("app_documents")')) {
  content = content.replace(
    /const \[documents, setDocuments\] = useState<AppDocument\[\]>\(\[\]\);/,
    `const [documents, setDocuments] = useState<AppDocument[]>(() => {
    const saved = localStorage.getItem("app_documents");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem("app_documents", JSON.stringify(documents));
  }, [documents]);`
  );
  fs.writeFileSync('src/App.tsx', content);
}
