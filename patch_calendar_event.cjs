const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// Add the state
code = code.replace(
  `const [showNewEventModal, setShowNewEventModal] = useState(false);`,
  `const [showNewEventModal, setShowNewEventModal] = useState(false);\n  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);`
);

// Monthly view click
code = code.replace(
  /onClick=\{\(e\) => e\.stopPropagation\(\)\}\s*>\s*<span className="font-bold">\{evt\.startTime\}<\/span> \{evt\.title\}/g,
  `onClick={(e) => { e.stopPropagation(); setSelectedEvent(evt); }}\n                    >\n                      <span className="font-bold">{evt.startTime}</span> {evt.title}`
);

// Weekly view click
code = code.replace(
  /<div key=\{evt\.id\} className="text-xs p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 cursor-pointer hover:bg-blue-100 shadow-sm" onClick=\{\(e\) => e\.stopPropagation\(\)\}>/g,
  `<div key={evt.id} className="text-xs p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 cursor-pointer hover:bg-blue-100 shadow-sm" onClick={(e) => { e.stopPropagation(); setSelectedEvent(evt); }}>`
);

// Daily view click
// We also need to add onClick on daily view dayEvents.map(evt => (...))
code = code.replace(
  /dayEvents\.map\(evt => \(\n              <div key=\{evt\.id\} className="flex space-x-4 p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors bg-white shadow-sm">/g,
  `dayEvents.map(evt => (\n              <div key={evt.id} onClick={(e) => { e.stopPropagation(); setSelectedEvent(evt); }} className="cursor-pointer flex space-x-4 p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors bg-white shadow-sm">`
);

// Add the modal at the end before closing div
const modalCode = `
      {selectedEvent && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="font-bold text-lg text-slate-800">Termindetails</h2>
              <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm text-slate-700">
              <div>
                <span className="block text-xs font-bold text-slate-400 mb-1">Titel</span>
                <span className="font-semibold text-slate-800">{selectedEvent.title}</span>
              </div>
              <div className="flex space-x-8">
                <div>
                  <span className="block text-xs font-bold text-slate-400 mb-1">Datum</span>
                  <span className="font-semibold">{selectedEvent.startDate}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 mb-1">Zeit</span>
                  <span className="font-semibold">{selectedEvent.startTime} - {selectedEvent.endTime}</span>
                </div>
              </div>
              {selectedEvent.location && (
                <div>
                  <span className="block text-xs font-bold text-slate-400 mb-1">Ort</span>
                  <span className="font-semibold">{selectedEvent.location}</span>
                </div>
              )}
              {selectedEvent.category && (
                <div>
                  <span className="block text-xs font-bold text-slate-400 mb-1">Kategorie</span>
                  <span className="inline-block px-2 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800">
                    {selectedEvent.category}
                  </span>
                </div>
              )}
              {selectedEvent.description && (
                <div>
                  <span className="block text-xs font-bold text-slate-400 mb-1">Beschreibung</span>
                  <p className="whitespace-pre-wrap">{selectedEvent.description}</p>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button onClick={() => setSelectedEvent(null)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg">
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
`;

code = code.replace(
  `    </div>\n  );\n}`,
  modalCode + `\n    </div>\n  );\n}`
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
