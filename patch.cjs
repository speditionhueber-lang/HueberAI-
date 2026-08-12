const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `<div className="hidden md:flex p-6 border-b border-slate-800 items-center space-x-3">`;
const replacement = `<div className="flex p-4 md:p-6 border-b border-slate-800 items-center justify-between">
            <div className="flex items-center space-x-3">`;

code = code.replace(target, replacement);

const target2 = `<h1 className="font-bold text-base tracking-wide uppercase text-indigo-400">Hueber Studio</h1>
              <p className="text-xs text-slate-400">Spedition & Logistik</p>
            </div>
          </div>`;

const replacement2 = `<h1 className="font-bold text-base tracking-wide uppercase text-indigo-400">Hueber Studio</h1>
                <p className="text-xs text-slate-400">Spedition & Logistik</p>
              </div>
            </div>
            <button onClick={() => setMobileMenuOpen(false)} className="md:hidden p-2 text-slate-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>`;

code = code.replace(target2, replacement2);

fs.writeFileSync('src/App.tsx', code);
