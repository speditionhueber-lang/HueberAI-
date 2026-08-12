const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// We will use string replacements and regexes to remove MS Graph logic.
// 1. Remove MS Graph token states
code = code.replace(/const \[msGraphToken[\s\S]*?setShowAddRealEmailModal\(false\);/g, '');

// 2. Remove fetchRealMsGraphEmails
code = code.replace(/const fetchRealMsGraphEmails[\s\S]*?console.warn\('Error checking folder', e\);\n    }\n  };/g, 'const checkUnreadMessages = async () => {\n    // noop\n  };');

// 3. Remove fetchRealMsGraphCalendarEvents
code = code.replace(/const fetchRealMsGraphCalendarEvents[\s\S]*?console.warn\('MS Graph Calendar API Note:', errMsg\);\n[^\}]+?\}\n    \}\n  \};/g, '');

// 4. Remove MS Graph auto-sync useEffects
code = code.replace(/\/\/ Auto-sync on component mount if MS Graph token exists[\s\S]*?fetchRealMsGraphCalendarEvents\(\);\n    \}\n  \}, \[msGraphToken\]\);/g, '');

// 5. Remove "Echte E-Mails / MS Graph" UI bits
code = code.replace(/\{showAddRealEmailModal && \([\s\S]*?\}\)/g, '');
code = code.replace(/\{showLoginModal && \([\s\S]*?\}\)/g, '');
code = code.replace(/\{showDiagLoginForm && \([\s\S]*?\}\)/g, '');
code = code.replace(/\{showStatusModal && \([\s\S]*?\}\)/g, '');
code = code.replace(/\{showDiagnosticModal && \([\s\S]*?\}\)/g, '');

// 6. Remove the buttons for MS Graph/Dummy data
code = code.replace(/<div className="flex items-center space-x-3 shrink-0">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/, '</div></div></div></div>');

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
