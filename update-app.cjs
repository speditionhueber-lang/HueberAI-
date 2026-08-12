const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const anchor = `  useEffect(() => {
    const handleCount = (e: any) => setAiTasksCount(e.detail);
    window.addEventListener('mail-tasks-count', handleCount);
    return () => window.removeEventListener('mail-tasks-count', handleCount);
  }, []);`;

const newCode = `  useEffect(() => {
    const handleCount = (e: any) => setAiTasksCount(e.detail);
    window.addEventListener('mail-tasks-count', handleCount);
    return () => window.removeEventListener('mail-tasks-count', handleCount);
  }, []);

  useEffect(() => {
    const handleOpenMail = (e: any) => {
      setMailKalenderTarget({ type: 'mail', emailStr: e.detail });
      setActiveTab('mail_kalender');
    };
    window.addEventListener('open-mail-from-ai', handleOpenMail);
    return () => window.removeEventListener('open-mail-from-ai', handleOpenMail);
  }, []);`;

code = code.replace(anchor, newCode);
fs.writeFileSync('src/App.tsx', code);
