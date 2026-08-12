const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes("import { get, set } from 'idb-keyval';")) {
  code = code.replace(
    "import React, { useState, useEffect, useMemo, useRef } from 'react';",
    "import React, { useState, useEffect, useMemo, useRef } from 'react';\nimport { get, set } from 'idb-keyval';"
  );
}

const oldState = `  const [documents, setDocuments] = useState<AppDocument[]>(() => {
    const saved = localStorage.getItem("app_documents");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem("app_documents", JSON.stringify(documents));
  }, [documents]);`;

const newState = `  const [documents, setDocuments] = useState<AppDocument[]>([]);
  const [documentsLoaded, setDocumentsLoaded] = useState(false);

  useEffect(() => {
    get('app_documents').then(saved => {
      if (saved) {
        setDocuments(saved);
      } else {
        const savedLs = localStorage.getItem("app_documents");
        if (savedLs) {
          try {
            const parsed = JSON.parse(savedLs);
            setDocuments(parsed);
          } catch (e) {}
        }
      }
      setDocumentsLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (documentsLoaded) {
      set('app_documents', documents).catch(console.error);
      // clear local storage to fix quota issues
      if (localStorage.getItem("app_documents")) {
        localStorage.removeItem("app_documents");
      }
    }
  }, [documents, documentsLoaded]);`;

code = code.replace(oldState, newState);
fs.writeFileSync('src/App.tsx', code);
