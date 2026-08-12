const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// add import DOMPurify from 'dompurify';
if (!code.includes("import DOMPurify")) {
  code = code.replace(
    "import React, { useState, useEffect, useMemo } from 'react';",
    "import React, { useState, useEffect, useMemo } from 'react';\nimport DOMPurify from 'dompurify';"
  );
}

// replace body rendering
const oldRender = `<div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {selectedEmail.body}
                    </div>`;

const newRender = `<div className="text-sm text-slate-700 leading-relaxed overflow-hidden">
                      {selectedEmail.htmlBody ? (
                        <div 
                           dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedEmail.htmlBody) }} 
                           className="email-html-content"
                        />
                      ) : (
                        <div className="whitespace-pre-wrap">{selectedEmail.body}</div>
                      )}
                      
                      {/* Attachments Section */}
                      {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                        <div className="mt-8 pt-4 border-t border-slate-200">
                          <h4 className="text-sm font-semibold text-slate-800 mb-3 flex items-center">
                            <Paperclip className="w-4 h-4 mr-2" />
                            Anhänge ({selectedEmail.attachments.length})
                          </h4>
                          <div className="flex flex-wrap gap-3">
                            {selectedEmail.attachments.map(att => (
                              <div key={att.id} className="flex items-center p-3 border border-slate-200 rounded-lg bg-slate-50 min-w-[200px] max-w-sm">
                                <FileText className="w-8 h-8 text-blue-500 mr-3 flex-shrink-0" />
                                <div className="flex-1 min-w-0 overflow-hidden">
                                  <div className="text-sm font-medium text-slate-700 truncate" title={att.name}>{att.name}</div>
                                  <div className="text-xs text-slate-500">{(att.size / 1024).toFixed(1)} KB</div>
                                </div>
                                {att.contentBytes && (
                                  <a 
                                    href={\`data:\${att.contentType};base64,\${att.contentBytes}\`}
                                    download={att.name}
                                    className="ml-3 p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors flex-shrink-0"
                                    title="Herunterladen"
                                  >
                                    <Download className="w-4 h-4" />
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>`;

code = code.replace(oldRender, newRender);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
