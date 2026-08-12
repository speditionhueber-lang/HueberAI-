const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const oldModalClass = `className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden max-h-[90vh]"`;
const newModalClass = `className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden h-[90vh]"`;

code = code.replace(oldModalClass, newModalClass);

const oldEditorClass = `className="flex-1 min-h-[300px] flex flex-col"`;
const newEditorClass = `className="flex-1 flex flex-col min-h-0"`; // Make it flex-1 to fill the remaining space

code = code.replace(oldEditorClass, newEditorClass);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
