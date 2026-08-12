const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

code = code.replace(
  '<div className="h-full flex flex-col space-y-4">',
  '<div className="min-h-full md:h-full flex flex-col space-y-4">'
);

code = code.replace(
  '<div className="flex-1 flex overflow-hidden min-h-[600px] h-full">',
  '<div className="flex-1 flex overflow-y-auto md:overflow-hidden min-h-[600px] md:h-full">'
);

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
