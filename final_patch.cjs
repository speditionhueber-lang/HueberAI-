const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const lastPart = code.substring(code.indexOf('Wähle links eine Audiodatei'));
const endBracket = lastPart.indexOf('}');
if (endBracket !== -1) {
  // We want to replace the closing tags of WorkspaceTab
  const exactOld = `          </div>
        )}
      </div>

    </div>
  );
}`;
  
  const exactNew = `          </div>
        )}
      </div>
      
      </div>

      {/* Right Sidebar: AI Chat */}
      {showAiChat && (
         <div className="w-full md:w-[350px] shrink-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm flex flex-col h-full relative z-10 transition-all duration-300">
            <WorkspaceAIChat onClose={() => setShowAiChat(false)} />
         </div>
      )}

      {/* Toggle Right Button (if hidden) */}
      {!showAiChat && (
        <button onClick={() => setShowAiChat(true)} className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-slate-200 p-1.5 rounded-l-xl shadow-md z-10 hover:bg-slate-50 items-center justify-center border-r-0">
          <ChevronLeft className="w-4 h-4 text-slate-500" />
        </button>
      )}

    </div>
  );
}`;
  // Replace only the LAST occurrence of exactOld
  const lastIndex = code.lastIndexOf(exactOld);
  if (lastIndex !== -1) {
      code = code.substring(0, lastIndex) + exactNew + code.substring(lastIndex + exactOld.length);
      fs.writeFileSync('src/App.tsx', code);
      console.log('Patched successfully');
  } else {
      console.log('Could not find exact pattern at the end');
  }
}
