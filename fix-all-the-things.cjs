const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix DashboardLayout
const badDash1 = `                  onUpdateDocument={onUpdateDocument}
                  onAddDocument={onAddDocument}
                />
              )}

              {activeTab === 'mail_kalender' && (`;

const goodDash1 = `                  onUpdateDocument={(updatedDoc) => setDocuments(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d))}
                  onAddDocument={(newDoc) => setDocuments(prev => [newDoc, ...prev])}
                />
              )}

              {activeTab === 'mail_kalender' && (`;
code = code.replace(badDash1, goodDash1);

const badDash2 = `                  documents={documents}
                  onUpdateDocument={onUpdateDocument}
                  onAddDocument={onAddDocument}
                />
              )}
            </motion.div>`;
const goodDash2 = `                  documents={documents}
                  onUpdateDocument={(updatedDoc) => setDocuments(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d))}
                  onAddDocument={(newDoc) => setDocuments(prev => [newDoc, ...prev])}
                />
              )}
            </motion.div>`;
code = code.replace(badDash2, goodDash2);


// Fix KundenTab signature
const badKundenSig = `  documents = [],
  onNavigateToMail,
  onNavigateToCalendar
}: {`;

const goodKundenSig = `  documents = [],
  onUpdateDocument,
  onAddDocument,
  onNavigateToMail,
  onNavigateToCalendar
}: {`;
code = code.replace(badKundenSig, goodKundenSig);


fs.writeFileSync('src/App.tsx', code);
