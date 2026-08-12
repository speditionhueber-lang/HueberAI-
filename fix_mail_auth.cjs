const fs = require('fs');

let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

// 1. Fix isLoggedIn state initialization
const oldAuthState = `  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('outlook_logged_in') !== 'false';
  });`;

const newAuthState = `  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('outlook_logged_in') === 'true' && !!localStorage.getItem('ms_graph_access_token');
  });`;

code = code.replace(oldAuthState, newAuthState);

// 2. Remove blocking overlays
const mailOverlay = `            {!isLoggedIn && (
              <div className="absolute inset-0 z-20 bg-slate-50/90 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-8 text-center border border-slate-200">
                 <LogOut className="w-12 h-12 text-slate-300 mb-4" />
                 <h3 className="text-xl font-bold text-slate-800 mb-2">Sie sind abgemeldet</h3>
                 <p className="text-slate-500 mb-6 max-w-sm">Melden Sie sich an, um auf Ihre E-Mails und Termine zuzugreifen. Die Daten bleiben sicher gespeichert.</p>
                 <button onClick={loginWithMicrosoft} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all">Jetzt Anmelden</button>
              </div>
            )}`;

const calendarOverlay = `            {!isLoggedIn && (
              <div className="absolute inset-0 z-20 bg-slate-50/90 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-8 text-center border border-slate-200">
                 <LogOut className="w-12 h-12 text-slate-300 mb-4" />
                 <h3 className="text-xl font-bold text-slate-800 mb-2">Sie sind abgemeldet</h3>
                 <p className="text-slate-500 mb-6 max-w-sm">Melden Sie sich an, um auf Ihre E-Mails und Termine zuzugreifen. Die Daten bleiben sicher gespeichert.</p>
                 <button onClick={loginWithMicrosoft} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all">Jetzt Anmelden</button>
              </div>
            )}`;

code = code.replace(mailOverlay, '');
code = code.replace(calendarOverlay, '');

fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
