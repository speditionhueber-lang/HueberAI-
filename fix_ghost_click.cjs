const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
`                <button 
                  onClick={() => onSelect(null as any)} 
                  className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-800"
                >`,
`                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setTimeout(() => onSelect(null), 10);
                  }} 
                  className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-800"
                >`
);

code = code.replace(
`                    <button
                      type="button"
                      onClick={() => onSelect(null)}
                      className="md:hidden flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                      title="Zurück zur Liste"
                    >`,
`                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setTimeout(() => onSelect(null), 10);
                      }}
                      className="md:hidden flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ml-2"
                      title="Zurück zur Liste"
                    >`
);

fs.writeFileSync('src/App.tsx', code);
