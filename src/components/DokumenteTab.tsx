import React, { useState, useEffect, useRef } from 'react';
import type { Customer, AppDocument } from '@/src/lib/types';
import { FileText, Search, Upload, HardDrive, LogOut, Loader2, ExternalLink, RefreshCw, Mail, Trash2, ChevronLeft, X, FileWarning } from 'lucide-react';
import { GlobalDeleteDialog } from '@/src/components/GlobalDeleteDialog';
import { initAuth, googleSignIn, logout, getAccessToken } from '@/src/lib/auth';
import { getOrCreateCustomerFolder, uploadFileToDrive, listFilesInFolder, deleteDriveFile } from '@/src/lib/drive';
import type { User } from 'firebase/auth';

export function DokumenteTab({
  customers,
  activeCustomer,
  setActiveCustomer,
  documents,
  onDeleteDocument,
  onUpdateDocument,
  onAddDocument
}: {
  onUpdateDocument?: (doc: AppDocument) => void,
  onAddDocument?: (doc: AppDocument) => void,
  customers: Customer[],
  activeCustomer: Customer | null,
  setActiveCustomer: (c: Customer) => void,
  documents: AppDocument[],
  onDeleteDocument: (id: string) => void
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [needsAuth, setNeedsAuth] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<'local' | 'drive'>('local');
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [isDriveLoading, setIsDriveLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSyncingAttachments, setIsSyncingAttachments] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteLocalDocId, setDeleteLocalDocId] = useState<string | null>(null);
  const [deleteDriveFileId, setDeleteDriveFileId] = useState<string | null>(null);
  const [mahnungModalDoc, setMahnungModalDoc] = useState<AppDocument | null>(null);
  const [mahnungLevel, setMahnungLevel] = useState<number>(1);
  const [mahnungTage, setMahnungTage] = useState<number>(7);
  const [mahnungAufschlag, setMahnungAufschlag] = useState<number>(5);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setUser(user);
        setToken(token);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setDriveFiles([]);
  };

  useEffect(() => {
    if (activeCustomer && activeTab === 'drive' && token) {
      loadDriveFiles();
    }
  }, [activeCustomer, activeTab, token]);

  useEffect(() => {
    const handleOpenMahnung = (e: any) => {
      setMahnungModalDoc(e.detail);
    };
    window.addEventListener('open-mahnung-modal', handleOpenMahnung);
    return () => window.removeEventListener('open-mahnung-modal', handleOpenMahnung);
  }, []);
  
  const loadDriveFiles = async () => {
    if (!token || !activeCustomer) return;
    setIsDriveLoading(true);
    try {
      const folderId = await getOrCreateCustomerFolder(token, activeCustomer.name);
      const files = await listFilesInFolder(token, folderId);
      setDriveFiles(files);
    } catch (error) {
      console.error('Error loading drive files:', error);
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !token || !activeCustomer) return;

    setIsUploading(true);
    try {
      const folderId = await getOrCreateCustomerFolder(token, activeCustomer.name);
      
      for (let i = 0; i < files.length; i++) {
        await uploadFileToDrive(token, files[i], folderId);
      }
      
      // Reload files after upload
      await loadDriveFiles();
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Fehler beim Hochladen der Datei(en).');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSyncAttachments = async () => {
    if (!token || !activeCustomer || !activeCustomer.email) {
      if (!activeCustomer?.email) {
        alert('Dieser Kunde hat keine E-Mail-Adresse hinterlegt.');
      }
      return;
    }

    const msToken = localStorage.getItem('ms_graph_access_token');
    if (!msToken) {
      alert('Bitte melden Sie sich zuerst im E-Mail-Tab bei Microsoft an, um Anhänge abzurufen.');
      return;
    }

    setIsSyncingAttachments(true);
    try {
      // 1. Fetch emails from this customer with attachments
      const safeEmail = (activeCustomer.email || '').replace(/'/g, "''");
      const filterParam = encodeURIComponent(`from/emailAddress/address eq '${safeEmail}' and hasAttachments eq true`);
      const mailRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages?$filter=${filterParam}&$expand=attachments&$top=20`, {
        headers: { Authorization: `Bearer ${msToken}` }
      });
      
      if (!mailRes.ok) {
         throw new Error('Fehler beim Abrufen der E-Mails');
      }
      
      const mailData = await mailRes.json();
      let uploadedCount = 0;

      const folderId = await getOrCreateCustomerFolder(token, activeCustomer.name);
      const existingFiles = await listFilesInFolder(token, folderId);
      const existingFileNames = new Set(existingFiles.map(f => f.name));

      for (const msg of mailData.value || []) {
        for (const attachment of msg.attachments || []) {
           // Basic filter to ignore small inline signatures/images if needed
           if (attachment['@odata.type'] === '#microsoft.graph.fileAttachment' && attachment.contentBytes) {
              const fileName = attachment.name;
              // Skip if already in Drive to avoid duplicates
              if (existingFileNames.has(fileName)) continue;

              // Convert base64 to File object
              const byteCharacters = atob(attachment.contentBytes);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                 byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], { type: attachment.contentType });
              const file = new File([blob], fileName, { type: attachment.contentType });

              await uploadFileToDrive(token, file, folderId);
              existingFileNames.add(fileName);
              uploadedCount++;
           }
        }
      }

      if (uploadedCount > 0) {
        alert(`Erfolgreich ${uploadedCount} E-Mail-Anhänge in Google Drive gespeichert.`);
        await loadDriveFiles();
      } else {
        alert('Keine neuen E-Mail-Anhänge für diesen Kunden gefunden.');
      }

    } catch (err) {
      console.error('Error syncing attachments:', err);
      alert('Fehler beim Synchronisieren der E-Mail-Anhänge.');
    } finally {
      setIsSyncingAttachments(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.kundenNummer && c.kundenNummer.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const customerDocuments = activeCustomer 
    ? documents.filter(d => d.customerId === activeCustomer.id) 
    : [];

  return (
    <>
    <div className="h-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 overflow-hidden relative">
      {/* Customer List Panel (Left Side) */}
      <div className={`w-full md:w-1/3 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${activeCustomer ? "hidden md:flex" : "flex"}`}>
        {/* Search header */}
        <div className="p-4 border-b border-slate-100 space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input 
              type="text" 
              placeholder="Kunde suchen..." 
              value={searchQuery || ""}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:outline-indigo-500 focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Customer List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredCustomers.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm">Keine Kunden gefunden</div>
          ) : (
            filteredCustomers.map(customer => {
              const isActive = activeCustomer?.id === customer.id;
              const customerDocs = documents.filter(d => d.customerId === customer.id);
              const docCount = customerDocs.length;
              const docAbbrevs: {abbr: string, status?: string}[] = [];
              const seenTypes = new Set();
              customerDocs.forEach(d => {
                let abbr = '';
                if (d.type === 'Anzahlungsrechnung') abbr = 'AZ';
                if (d.type === 'Rechnung') abbr = 'RE';
                if (d.type === 'Lieferschein') abbr = 'LS';
                if (d.type === 'Orientierungsangebot') abbr = 'OA';
                
                if (abbr && !seenTypes.has(abbr)) {
                  // Allow multiple RE or AZ if they have different statuses? No, just show the most recent one or all?
                  // Let's just map all AZ and RE so we can see their colors, or pick the worst status.
                  // For simplicity, we can show a pill for each RE and AZ.
                }
              });
              
              // Let's rewrite it completely to map each document to its abbreviation.
              const docBadges = customerDocs.map(d => {
                let abbr = '';
                if (d.type === 'Anzahlungsrechnung') abbr = 'AZ';
                else if (d.type === 'Rechnung') abbr = 'RE';
                else if (d.type === 'Lieferschein') abbr = 'LS';
                else if (d.type === 'Orientierungsangebot') abbr = 'OA';
                else if (d.type === 'Mahnung') abbr = 'MA';
                else if (d.type === 'Stornorechnung') abbr = 'ST';
                return { abbr, status: d.status, id: d.id };
              }).filter(b => b.abbr !== '');

              
              return (
                <button
                  key={customer.id}
                  onClick={() => setActiveCustomer(customer)}
                  className={`w-full p-4 text-left flex items-start space-x-3 hover:bg-slate-50 transition-all ${
                    isActive ? 'bg-indigo-50/50 border-l-4 border-indigo-500' : 'border-l-4 border-transparent'
                  }`}
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-slate-800 flex items-center space-x-1.5 flex-wrap gap-y-1">
                        <span className="truncate max-w-[120px]" title={customer.name}>{customer.name}</span>
                        {docBadges.map(badge => {
                          let bgColor = "bg-slate-100 text-slate-700 border-slate-200";
                          if (badge.abbr === 'AZ' || badge.abbr === 'RE') {
                            bgColor = "bg-yellow-100 text-yellow-700 border-yellow-200";
                            if (badge.status === 'paid') bgColor = "bg-emerald-100 text-emerald-700 border-emerald-200";
                            if (badge.status === 'overdue' || badge.status === 'storno') bgColor = "bg-red-100 text-red-700 border-red-200";
                          } else if (badge.abbr === 'MA' || badge.abbr === 'ST') {
                            bgColor = "bg-red-100 text-red-700 border-red-200";
                          } else if (badge.abbr === 'OA' || badge.abbr === 'LS') {
                            bgColor = "bg-blue-100 text-blue-700 border-blue-200";
                          }
                          return (
                            <span key={badge.id} className={`text-[9px] font-bold px-1 py-0.5 rounded border ${bgColor}`}>
                              {badge.abbr}
                            </span>
                          );
                        })}
                        {customer.kundenNummer && <span className="text-[9px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">{customer.kundenNummer}</span>}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-500 truncate block max-w-[150px]">{customer.address?.city || 'Keine Stadt'}</span>
                      {docCount > 0 && <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-bold">{docCount} Dok</span>}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Panel - Documents (Right Side) */}
      <div className={`flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex-col h-full overflow-hidden ${!activeCustomer ? "hidden md:flex" : "flex"}`}>
        {activeCustomer ? (
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex flex-col space-y-4">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <button 
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setTimeout(() => setActiveCustomer(null as any), 150);
      }}
      className="md:hidden mr-2 p-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded transition-colors"
    >
      <ChevronLeft className="w-4 h-4" />
    </button>
    <h2 className="font-bold text-lg text-slate-800">Dokumente: {activeCustomer.name}</h2>
                    {activeCustomer.kundenNummer && (
                      <span className="bg-slate-800 text-white text-xs px-2 py-0.5 rounded font-bold shadow-sm">
                        {activeCustomer.kundenNummer}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">Kundenakten und Rechnungen verwalten</p>
                </div>
                {user && (
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2 text-xs text-slate-500">
                       <span className="w-2 h-2 rounded-full bg-green-500"></span>
                       <span>Verbunden als {user.email}</span>
                    </div>
                    <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors" title="Google abmelden">
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              
              <div className="flex space-x-2 bg-slate-200/50 p-1 rounded-lg w-fit">
                <button
                  onClick={() => setActiveTab('local')}
                  className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors flex items-center ${activeTab === 'local' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <FileText className="w-4 h-4 mr-2" /> Generierte PDFs
                </button>
                <button
                  onClick={() => setActiveTab('drive')}
                  className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors flex items-center ${activeTab === 'drive' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <HardDrive className="w-4 h-4 mr-2" /> Google Drive
                </button>
              </div>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto bg-slate-50/30">
              {activeTab === 'local' && (
                <>
                  {customerDocuments.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                        <FileText className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-sm font-medium">Noch keine Dokumente für diesen Kunden erstellt.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {customerDocuments.map(doc => (
                        <div key={doc.id} 
                          onClick={() => {
                            const dataUrl = (window as any).pdfDataUrls?.[doc.docNumber];
                            if (dataUrl) {
                               fetch(dataUrl).then(res => res.blob()).then(blob => {
                                   const blobUrl = URL.createObjectURL(blob);
                                   window.open(blobUrl, '_blank');
                               });
                            } else {
                               alert('Dokument kann nicht geöffnet werden, da es in einer früheren Sitzung erstellt wurde.');
                            }
                          }}
                          className="border border-slate-200 rounded-lg p-4 bg-white flex flex-col space-y-3 hover:border-indigo-400 transition-colors cursor-pointer shadow-sm hover:shadow-md">
                          <div className="flex flex-col space-y-2">
                            <div className="flex justify-between items-start">
                              <div className="space-y-1">
                                <span className={`inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                  doc.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 
                                  doc.status === 'overdue' ? 'bg-red-100 text-red-700' : 
                                  (doc.type === 'Rechnung' || doc.type === 'Anzahlungsrechnung') ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'
                                }`}>
                                  {doc.type}
                                  {doc.status === 'paid' && ' (Bezahlt)'}
                                  {doc.status === 'overdue' && ' (Überfällig)'}
                                  {doc.status === 'storno' && ' (Storniert)'}
                                </span>
                              <h4 className="font-bold text-slate-800 text-sm">{doc.docNumber}</h4>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); setDeleteLocalDocId(doc.id); }} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Dokument löschen">
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <span className="text-xs text-slate-400">{new Date(doc.date).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}</span>
                            </div>
                            
                            {(doc.type === 'Rechnung' || doc.type === 'Anzahlungsrechnung') && (
                              <div className="flex space-x-2 pt-2 border-t border-slate-100">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (onUpdateDocument && onAddDocument) {
                                      onUpdateDocument({...doc, status: 'storno'});
                                      onAddDocument({
                                        id: 'doc_' + Date.now(),
                                        customerId: doc.customerId,
                                        customerName: doc.customerName,
                                        type: 'Stornorechnung',
                                        docNumber: 'ST-' + doc.docNumber,
                                        date: new Date().toISOString(),
                                        amount: -(doc.amount || 0),
                                        stornoFor: doc.docNumber
                                      });
                                    }
                                  }}
                                  className="px-2 py-1 bg-red-50 text-red-700 text-xs font-bold rounded border border-red-200 hover:bg-red-100 transition-colors"
                                  title="Stornorechnung erstellen"
                                >
                                  ST
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setMahnungModalDoc(doc);
                                  }}
                                  className="px-2 py-1 bg-orange-50 text-orange-700 text-xs font-bold rounded border border-orange-200 hover:bg-orange-100 transition-colors"
                                >
                                  Mahnung
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (onUpdateDocument) {
                                      onUpdateDocument({...doc, status: 'paid'});
                                    }
                                  }}
                                  className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                >
                                  {doc.type === 'Rechnung' ? 'RE bezahlt' : 'AR bezahlt'}
                                </button>
                              </div>
                            )}

                            {doc.amount !== undefined && (
                              <div className="pt-2 border-t border-slate-100">
                                <span className="text-xs text-slate-500">Betrag:</span>
                                <span className="float-right font-bold text-sm">€{doc.amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === 'drive' && (
                <>
                  {needsAuth ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-6 max-w-md mx-auto text-center">
                      <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-2 shadow-sm">
                        <HardDrive className="w-8 h-8" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-slate-800">Mit Google Drive verbinden</h3>
                        <p className="text-sm text-slate-500">
                          Verbinden Sie Ihr Google Drive, um Kundenakten automatisch in separaten Ordnern zu speichern und direkt über die App auf Dateien zuzugreifen.
                        </p>
                      </div>
                      
                      <button 
                        onClick={handleLogin} 
                        disabled={isLoggingIn}
                        className="gsi-material-button w-full flex justify-center bg-white border border-[#dadce0] rounded hover:bg-[#f8fafc] hover:border-[#dadce0] transition-colors p-0 overflow-hidden shadow-sm h-10"
                      >
                        <div className="gsi-material-button-state"></div>
                        <div className="gsi-material-button-content-wrapper flex items-center justify-center w-full h-full px-3 space-x-3">
                          <div className="gsi-material-button-icon shrink-0">
                            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                              <path fill="none" d="M0 0h48v48H0z"></path>
                            </svg>
                          </div>
                          <span className="gsi-material-button-contents text-slate-600 font-medium text-sm font-roboto tracking-wide">Sign in with Google</span>
                        </div>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col h-full space-y-4">
                      {/* Upload Area */}
                      <div className="bg-white border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group relative">
                        <input 
                          type="file" 
                          multiple 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                          onChange={handleFileUpload}
                          disabled={isUploading || isDriveLoading}
                          ref={fileInputRef}
                        />
                        <div className="flex flex-col items-center justify-center space-y-3">
                          {isUploading ? (
                             <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                          ) : (
                             <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                               <Upload className="w-6 h-6" />
                             </div>
                          )}
                          <div>
                            <h3 className="font-bold text-slate-800">Dateien hochladen</h3>
                            <p className="text-xs text-slate-500 mt-1">
                              Ziehen Sie Dateien hierher oder klicken Sie, um Dokumente für <strong>{activeCustomer.name}</strong> auf Google Drive zu speichern.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* File List */}
                      <div className="flex-1 overflow-hidden flex flex-col bg-white border border-slate-200 rounded-xl shadow-sm">
                        <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:justify-between sm:items-center shrink-0 space-y-3 sm:space-y-0">
                          <h3 className="font-bold text-sm text-slate-800">Drive-Ordner: {activeCustomer.name}</h3>
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={handleLogout}
                              className="text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded transition-colors flex items-center border border-red-200"
                              title="Verbindung zu Google Drive trennen"
                            >
                              <LogOut className="w-3.5 h-3.5 mr-1.5" /> Google Drive trennen
                            </button>
                            <button 
                              onClick={handleSyncAttachments}
                              disabled={isSyncingAttachments || isDriveLoading}
                              className="text-xs font-bold text-blue-600 hover:text-blue-700 disabled:opacity-50 flex items-center space-x-1.5 px-2 py-1 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                              title="Anhänge aus E-Mails dieses Kunden automatisch in Drive speichern"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>{isSyncingAttachments ? 'Importiere...' : 'Anhänge importieren'}</span>
                            </button>
                            <button onClick={loadDriveFiles} className="text-xs font-bold text-indigo-600 hover:text-indigo-700 disabled:opacity-50" disabled={isDriveLoading}>
                              {isDriveLoading ? 'Aktualisiere...' : 'Aktualisieren'}
                            </button>
                          </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4">
                          {isDriveLoading && driveFiles.length === 0 ? (
                            <div className="h-full flex items-center justify-center">
                              <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                            </div>
                          ) : driveFiles.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3">
                              <HardDrive className="w-10 h-10 text-slate-200" />
                              <p className="text-sm">Keine Dateien im Google Drive Ordner gefunden.</p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {driveFiles.map(file => (
                                <a 
                                  key={file.id} 
                                  href={file.webViewLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors group"
                                >
                                  <div className="flex items-center space-x-3 overflow-hidden">
                                    <FileText className="w-5 h-5 text-indigo-400 shrink-0" />
                                    <span className="text-sm font-medium text-slate-700 truncate">{file.name}</span>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 shrink-0" />
                                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setDeleteDriveFileId(file.id); }} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Datei löschen">
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-4">
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center">
              <Search className="w-6 h-6 text-slate-300" />
            </div>
            <p className="text-sm">Bitte links einen Kunden auswählen, um Dokumente anzuzeigen.</p>
          </div>
        )}
      </div>
    </div>
      {mahnungModalDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-red-50">
              <h3 className="font-bold text-red-800 text-lg flex items-center"><FileWarning className="w-5 h-5 mr-2"/> Mahnung generieren</h3>
              <button onClick={() => setMahnungModalDoc(null)} className="text-red-400 hover:text-red-600"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">Mahnung für Dokument <strong>{mahnungModalDoc.docNumber}</strong> erstellen.</p>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Mahnstufe (1, 2 oder 3)</label>
                <input type="number" min="1" max="3" value={mahnungLevel} onChange={e => setMahnungLevel(parseInt(e.target.value))} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Zahlungsfrist (Tage)</label>
                <input type="number" min="1" value={mahnungTage} onChange={e => setMahnungTage(parseInt(e.target.value))} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Aufschlag (Mahngebühr in %)</label>
                <input type="number" min="0" value={mahnungAufschlag} onChange={e => setMahnungAufschlag(parseInt(e.target.value))} className="w-full p-2 border border-slate-200 rounded-lg text-sm" />
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end space-x-3">
              <button onClick={() => setMahnungModalDoc(null)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-800">Abbrechen</button>
              <button onClick={() => {
                if (onAddDocument && onUpdateDocument) {
                  onUpdateDocument({ ...mahnungModalDoc, status: 'overdue', mahnungLevel });
                  onAddDocument({
                    id: 'doc_' + Date.now(),
                    customerId: mahnungModalDoc.customerId,
                    customerName: mahnungModalDoc.customerName,
                    type: 'Mahnung',
                    docNumber: 'MA-' + mahnungModalDoc.docNumber + '-' + mahnungLevel,
                    date: new Date().toISOString(),
                    amount: (mahnungModalDoc.amount || 0) * (1 + mahnungAufschlag / 100),
                    status: 'pending'
                  });
                }
                setMahnungModalDoc(null);
                alert('Mahnung wurde generiert und gespeichert!');
              }} className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl shadow-sm">
                Erstellen
              </button>
            </div>
          </div>
        </div>
      )}
      <GlobalDeleteDialog
        isOpen={!!deleteLocalDocId}
        onClose={() => setDeleteLocalDocId(null)}
        onConfirm={() => { if(deleteLocalDocId) { onDeleteDocument(deleteLocalDocId); setDeleteLocalDocId(null); } }}
        title="Dokument löschen"
        description="Möchten Sie dieses Dokument wirklich löschen?"
      />
      <GlobalDeleteDialog
        isOpen={!!deleteDriveFileId}
        onClose={() => setDeleteDriveFileId(null)}
        onConfirm={async () => {
          if (deleteDriveFileId && token) {
            try {
              await deleteDriveFile(token, deleteDriveFileId);
              setDeleteDriveFileId(null);
              loadDriveFiles();
            } catch (err) {
              console.error('Failed to delete drive file', err);
              alert('Fehler beim Löschen der Datei.');
            }
          }
        }}
        title="Google Drive Datei löschen"
        description="Möchten Sie diese Datei wirklich endgültig aus Google Drive löschen?"
      />
    </>
  );
}
