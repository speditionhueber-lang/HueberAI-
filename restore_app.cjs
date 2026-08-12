const fs = require('fs');

const missingCode = `export default function App() {
  return (
    <CustomerProvider>
      <OfferProvider>
        <DashboardLayout />
      </OfferProvider>
    </CustomerProvider>
  );
}

function formatDateSafe(dateVal: any): string {
  if (!dateVal) return '—';
  try {
    if (typeof dateVal === 'string') {
      const deMatch = dateVal.match(/^(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})/);
      if (deMatch) {
        return dateVal;
      }
    }
    if (typeof dateVal === 'object') {
      if (typeof dateVal.toDate === 'function') {
        return dateVal.toDate().toLocaleDateString('de-DE');
      }
    }
    const d = new Date(dateVal);
    if (!isNaN(d.getTime())) return d.toLocaleDateString('de-DE');
  } catch (e) {
    return '—';
  }
  return '—';
}

function DashboardLayout() {
  const { customers, activeCustomer, setActiveCustomer, loading, updateCustomer, addCustomer, deleteCustomer } = useCustomer();
  const { loadItemsForCustomer } = useOffer();
  const [mobileAIMode, setMobileAIMode] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [activeTab, setActiveTab] = useState<'kunden' | 'rechner' | 'disposition' | 'finanzen' | 'mitarbeiter' | 'workspace' | 'dokumente' | 'mail_kalender'>('kunden');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [documents, setDocuments] = useState<AppDocument[]>(() => {
    const saved = localStorage.getItem("app_documents");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem("app_documents", JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    // 1. Process URL hash if redirected back from Microsoft OAuth
    const hash = window.location.hash;
    if (hash && (hash.includes('access_token=') || hash.includes('id_token='))) {
      const params = new URLSearchParams(hash.replace(/^#/, ''));
      const accessToken = params.get('access_token');
      const idToken = params.get('id_token');
      const token = accessToken || idToken;

      if (token) {
        // If this is a popup window, send the token to the parent
        if (window.opener && window.opener !== window) {
          try {
            window.opener.postMessage({ 
              type: 'MS_OAUTH_TOKEN', 
              token: token, 
              isAccessToken: !!accessToken 
            }, '*');
            window.close();
            return;
          } catch (e) {
            console.warn('PostMessage popup error:', e);
          }
        } else {
          // If this is the main window (redirect mode), save directly
          if (accessToken) {
            localStorage.setItem('ms_graph_access_token', accessToken);
            window.dispatchEvent(new CustomEvent('ms_oauth_token_received', { detail: accessToken }));
          } else {
            alert('Hinweis: Nur ID-Token empfangen. Im Azure Portal muss "Zugriffstoken" angehakt sein.');
          }
          // Clear URL hash for a clean address bar
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
    }

    // 2. Global listener for postMessage (from popup)
    const handleOAuthMessage = (event: MessageEvent) => {
      console.log("Received message from origin:", event.origin);
      
      if (event.data && event.data.type === 'MS_OAUTH_TOKEN' && event.data.token) {
        if (!event.data.isAccessToken) {
          alert('Hinweis: Nur ID-Token empfangen. Im Azure Portal muss "Zugriffstoken" angehakt sein.');
          return;
        }
        localStorage.setItem('ms_graph_access_token', event.data.token);
        localStorage.setItem('outlook_logged_in', 'true');
        window.dispatchEvent(new CustomEvent('ms_oauth_token_received', { detail: event.data.token }));
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    
    const handleResize = () => {
      setMobileAIMode(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('message', handleOAuthMessage);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // States for interactive PDF editing modal
  const [showEditPDFModal, setShowEditPDFModal] = useState(false);
  const [editPDFType, setEditPDFType] = useState<'orientierung' | 'anzahlung' | 'rechnung' | 'lieferschein' | null>(null);
  const [editLieferscheinJob, setEditLieferscheinJob] = useState<any>(null);
  const [editLieferscheinWorkers, setEditLieferscheinWorkers] = useState<any[]>([]);
  const [editLieferscheinNote, setEditLieferscheinNote] = useState<string>('');
  const [editPDFCustomer, setEditPDFCustomer] = useState<Customer | null>(null);
  const [editPDFItems, setEditPDFItems] = useState<OfferItem[]>([]);
  const [editPDFTotalM3, setEditPDFTotalM3] = useState<number>(0);
  const [editPDFAnzahlung, setEditPDFAnzahlung] = useState<number>(0);
  const [editPDFRestbetrag, setEditPDFRestbetrag] = useState<number>(0);
  const [editPDFDocNumber, setEditPDFDocNumber] = useState<string>('');
  const [editPDFDocDate, setEditPDFDocDate] = useState<string>('');
  const [editPDFLeistungsdatum, setEditPDFLeistungsdatum] = useState<string>('');
  const [anzahlungPercent, setAnzahlungPercent] = useState<number>(30);
  const [alreadyPaidAmount, setAlreadyPaidAmount] = useState<number>(0);

  const getNextDocNumber = (type: string, customerId: string) => {
    const dateStr = new Date().toISOString().split('T')[0];
    const prefix = type.substring(0,3).toUpperCase();
    return \`\${prefix}-\${dateStr}-\${customerId.substring(0,4)}\`;
  };

  useEffect(() => {
    globalOnTriggerOrientierungsangebot = (customer: Customer, items: OfferItem[], totalM3: number) => {
      setEditPDFCustomer(customer);
      setEditPDFItems(items);
      setEditPDFTotalM3(totalM3);
      setEditPDFType('orientierung');
      setEditPDFDocNumber(getNextDocNumber('ORI', customer.id));
      setEditPDFDocDate(new Date().toLocaleDateString('de-DE'));
      setShowEditPDFModal(true);
    };

    globalOnTriggerAnzahlungsrechnung = (customer: Customer, items: OfferItem[], totalM3: number) => {
      setEditPDFCustomer(customer);
      setEditPDFItems(items);
      setEditPDFTotalM3(totalM3);
      setEditPDFType('anzahlung');
      setAnzahlungPercent(30);
      setEditPDFDocNumber(getNextDocNumber('ANZ', customer.id));
      setEditPDFDocDate(new Date().toLocaleDateString('de-DE'));
      setShowEditPDFModal(true);
    };

    globalOnTriggerRechnung = (customer: Customer, items: OfferItem[], totalM3: number) => {
      setEditPDFCustomer(customer);
      setEditPDFItems(items);
      setEditPDFTotalM3(totalM3);
      setEditPDFType('rechnung');
      setAlreadyPaidAmount(0);
      setEditPDFDocNumber(getNextDocNumber('REC', customer.id));
      setEditPDFDocDate(new Date().toLocaleDateString('de-DE'));
      setEditPDFLeistungsdatum(customer.umzugsdetails?.gewuenschterUmzugstermin || '');
      setShowEditPDFModal(true);
    };

    globalOnAddDocument = (customer: Customer, type: string, url: string, docNumber: string) => {
      setDocuments(prev => [...prev, {
        id: 'doc_' + Date.now(),
        customerId: customer.id,
        customerName: customer.name,
        type: type,
        url: url,
        docNumber: docNumber,
        date: new Date().toISOString()
      }]);
    };
    
    globalOnTriggerLieferschein = (job: any) => {
      setEditLieferscheinJob(job);
      setEditLieferscheinWorkers(job.assignedWorkers || []);
      setEditLieferscheinNote('');
      setEditPDFType('lieferschein');
      setEditPDFDocNumber(getNextDocNumber('LIEF', job.customerId));
      setEditPDFDocDate(new Date().toLocaleDateString('de-DE'));
      setShowEditPDFModal(true);
    };

    return () => {
      globalOnTriggerOrientierungsangebot = null;
      globalOnTriggerAnzahlungsrechnung = null;
      globalOnTriggerRechnung = null;
      globalOnAddDocument = null;
      globalOnTriggerLieferschein = null;
    };
  }, []);

  const handleUpdateEditItem = (index: number, fields: Partial<OfferItem>) => {
    setEditPDFItems(prev => prev.map((item, i) => {
      if (i !== index) return item;
      const updated = { ...item, ...fields };
      updated.total = updated.quantity * updated.unitPrice;
      return updated;
    }));
  };

  const handleRemoveEditItem = (index: number) => {
    setEditPDFItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddEditItem = () => {
    setEditPDFItems(prev => [...prev, {
      id: 'manual_' + Date.now(),
      description: 'Neue Position',
      quantity: 1,
      unitPrice: 0,
      total: 0
    }]);
  };

  const subtotalEdit = editPDFItems.reduce((sum, i) => sum + i.total, 0);
  const vatEdit = subtotalEdit * 0.20;
  const totalGrossEdit = subtotalEdit + vatEdit;
  
  const calculatedAnzahlung = (totalGrossEdit * (anzahlungPercent / 100));
  const calculatedRestbetrag = totalGrossEdit - alreadyPaidAmount;

  const handleGenerateDocument = () => {
    if (!editPDFCustomer) return;
    
    if (editPDFType === 'orientierung') {
      const { url } = generateOrientierungsangebotPDF(editPDFCustomer, editPDFItems, editPDFTotalM3, editPDFDocNumber, editPDFDocDate);
      if (globalOnAddDocument) {
        globalOnAddDocument(editPDFCustomer, 'Angebot', url, editPDFDocNumber);
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'anzahlung') {
      const { url } = generateAnzahlungsrechnungPDF(editPDFCustomer, editPDFItems, editPDFTotalM3, editPDFDocNumber, editPDFDocDate, calculatedAnzahlung);
      if (globalOnAddDocument) {
        globalOnAddDocument(editPDFCustomer, 'Anzahlungsrechnung', url, editPDFDocNumber);
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'rechnung') {
      const { url } = generateRechnungPDF(editPDFCustomer, editPDFItems, editPDFTotalM3, editPDFDocNumber, editPDFDocDate, editPDFLeistungsdatum, calculatedRestbetrag, alreadyPaidAmount);
      if (globalOnAddDocument) {
        globalOnAddDocument(editPDFCustomer, 'Rechnung', url, editPDFDocNumber);
      }
      setActiveTab('dokumente');
    } else if (editPDFType === 'lieferschein' && editLieferscheinJob) {
      const job = editLieferscheinJob;
      const workerDetails = editLieferscheinWorkers.map(w => ({ name: typeof w === 'string' ? w : w.name, times: '' }));
      const docNumber = editPDFDocNumber;
      
      const { url } = generateLieferscheinPDF(
        job.customerName,
        job.startAddress,
        job.endAddress,
        job.date,
        workerDetails,
        editLieferscheinNote,
        docNumber
      );
      
      setDocuments(prev => [...prev, {
        id: 'doc_' + Date.now(),
        customerId: job.customerId,
        customerName: job.customerName,
        type: 'Lieferschein',
        docNumber: docNumber,
        date: new Date().toISOString()
      }]);
      setActiveTab('dokumente');
    }
    setShowEditPDFModal(false);
  }

  // Customers Logic
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [modalTab, setModalTab] = useState<'manual'|'ai'>('manual');
  const [newCustName, setNewCustName] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [importText, setImportText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  useEffect(() => {
    if (customers.length > 0 && !activeCustomer) {
      setActiveCustomer(customers[0]);
    }
  }, [customers, activeCustomer, setActiveCustomer]);

  const handleSelectCustomer = async (cust: Customer) => {
    setActiveCustomer(cust);
    if (!cust.items || cust.items.length === 0) {
      await loadItemsForCustomer(cust.id);
    }
  };

  const handleAddManualCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName) return;
    
    const newCust: Customer = {
      id: 'cust_' + Date.now(),
      name: newCustName,
      email: newCustEmail,
      phone: newCustPhone,
      address: { street: '', city: '', zip: '', country: 'Österreich' },
      nameLower: newCustName.toLowerCase(),
      createdAt: new Date().toISOString(),
      avatarUrl: \`https://picsum.photos/seed/\${Date.now()}/40/40\`,
      abholadresse: { strasse: '', stockwerk: '0', aufzug: 'Nein', entfernungLKW: '10', gebaeudetyp: 'Neubau' },
      zieladresse: { strasse: '', stockwerk: '0', aufzug: 'Nein', entfernungLKW: '10', gebaeudetyp: 'Neubau' },
      umzugsdetails: { gewuenschterUmzugstermin: new Date().toLocaleDateString('de-DE') },
      gegenstaende: {},
      nebenleistungen: {
        einrichtenHVZ: false,
        moebelmontage: false,
        transportVersicherung: false,
      }
    };

    await addCustomer(newCust);
    handleSelectCustomer(newCust);
    setSearchQuery('');
    setActiveTab('kunden');
    setShowAddCustomerModal(false);
    setNewCustName('');
    setNewCustEmail('');
    setNewCustPhone('');
  };

  const handleImportCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText.trim()) return;
    setIsExtracting(true);
    try {
      const res = await fetch('/api/ai/extract-customer-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: importText })
      });
      if (res.ok) {
        const parsed = await res.json();
        const normalizedCustomer = normalizeCustomerData(parsed);
        await addCustomer(normalizedCustomer);
        handleSelectCustomer(normalizedCustomer);
        setSearchQuery('');
        setActiveTab('kunden');
        setShowAddCustomerModal(false);
        setImportText('');
        setModalTab('manual');
      } else {
        alert('Extraktion fehlgeschlagen. Bitte versuche es erneut oder lege den Kunden manuell an.');
      }
    } catch (e) {
      console.error("Text customer extraction failed:", e);
      alert('Es gab einen Fehler bei der KI-Extraktion. Bitte versuche es manuell.');
    } finally {
      setIsExtracting(false);
    }
  };

  if (mobileAIMode) {
    return (
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">
        <WorkspaceTab 
          onProfileExtracted={(cust) => {
            handleSelectCustomer(cust);
            setMobileAIMode(false);
            setActiveTab('kunden');
          }}
          isMobileAIMode={true}
          onExitMobileAIMode={() => setMobileAIMode(false)}
        />
      </div>
    );
  }
`;

let code = fs.readFileSync('src/App.tsx', 'utf8');
const badMatchRegex = /export default function App\(\) \{[\s\S]*?if \(mobileAIMode\) \{[\s\S]*?<\/div>\s*\);\s*\}/;

code = code.replace(badMatchRegex, missingCode);
fs.writeFileSync('src/App.tsx', code);
