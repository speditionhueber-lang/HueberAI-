const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

if (!code.includes('import { GlobalDeleteDialog }')) {
  code = code.replace(
    'import { Mail, Calendar as CalendarIcon, UserPlus, Inbox, Send, Edit3, Trash2, Calendar, Layout, Search, Star, MessageSquare, ChevronLeft, ChevronRight, X, Clock, MapPin, Phone, CheckCircle, Video } from \'lucide-react\';',
    'import { Mail, Calendar as CalendarIcon, UserPlus, Inbox, Send, Edit3, Trash2, Calendar, Layout, Search, Star, MessageSquare, ChevronLeft, ChevronRight, X, Clock, MapPin, Phone, CheckCircle, Video } from \'lucide-react\';\nimport { GlobalDeleteDialog } from \'@/src/components/GlobalDeleteDialog\';'
  );
}

// Add delete Email state
code = code.replace(
  'const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);',
  'const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);\n  const [deleteEmailId, setDeleteEmailId] = useState<string | null>(null);'
);

// Delete function
const deleteFunc = `
  const handleDeleteEmail = async () => {
    if (!deleteEmailId || !token) return;
    try {
      const res = await fetch(\`https://graph.microsoft.com/v1.0/me/messages/\${deleteEmailId}\`, {
        method: 'DELETE',
        headers: { Authorization: \`Bearer \${token}\` }
      });
      if (res.ok || res.status === 204) {
        setEmails(prev => prev.filter(m => m.id !== deleteEmailId));
        if (selectedEmailId === deleteEmailId) {
          setSelectedEmailId(null);
        }
      } else {
        alert('Fehler beim Löschen der E-Mail.');
      }
    } catch (err) {
      console.error('Error deleting email', err);
    } finally {
      setDeleteEmailId(null);
    }
  };
`;

code = code.replace(
  'const [isComposing, setIsComposing] = useState(false);',
  deleteFunc + '\n  const [isComposing, setIsComposing] = useState(false);'
);

// Replace the delete button in the email view header
const emailViewHeader = `<button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Löschen">
                            <Trash2 className="w-4 h-4" />
                          </button>`;
const newEmailViewHeader = `<button onClick={() => setDeleteEmailId(selectedEmail.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Löschen">
                            <Trash2 className="w-4 h-4" />
                          </button>`;
code = code.replace(emailViewHeader, newEmailViewHeader);

// Replace delete button in email list
const emailListHeader = `<button className="text-slate-300 hover:text-red-500 transition-colors p-1" title="Löschen" onClick={(e) => { e.stopPropagation(); }}>
                          <Trash2 className="w-3 h-3" />
                        </button>`;
const newEmailListHeader = `<button className="text-slate-300 hover:text-red-500 transition-colors p-1" title="Löschen" onClick={(e) => { e.stopPropagation(); setDeleteEmailId(mail.id); }}>
                          <Trash2 className="w-3 h-3" />
                        </button>`;
code = code.replace(emailListHeader, newEmailListHeader);


code = code.replace(
  '    </div>\n  );\n}',
  `      {selectedEvent && (
        <GlobalDeleteDialog
          isOpen={!!deleteEmailId}
          onClose={() => setDeleteEmailId(null)}
          onConfirm={handleDeleteEmail}
          title="E-Mail löschen"
          description="Möchten Sie diese E-Mail wirklich endgültig löschen?"
        />
      )}
    </div>
  );
}`
);

// Fix if selectedEvent condition wraps the GlobalDeleteDialog... wait, let me just add it before the last 2 lines correctly.
// A more robust way to add to end of MailKalenderTab:
code = code.replace(
  /\{\s*selectedEvent && \(\s*<div.*?Schließen\s*<\/button>\s*<\/div>\s*<\/div>\s*<\/div>\s*\)\s*\}\s*<\/div>\s*\)\;\s*\}/s,
  (match) => {
    return match.replace(
      '      )}\n    </div>\n  );\n}',
      `      )}\n      <GlobalDeleteDialog\n        isOpen={!!deleteEmailId}\n        onClose={() => setDeleteEmailId(null)}\n        onConfirm={handleDeleteEmail}\n        title="E-Mail löschen"\n        description="Möchten Sie diese E-Mail wirklich endgültig löschen?"\n      />\n    </div>\n  );\n}`
    );
  }
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
