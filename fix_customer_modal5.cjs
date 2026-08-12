const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const replacement = `        ) : (
          <AIAssistantWidget />
        )}
      </div>
      {/* Mobile Customer Select Modal */}`;

code = code.replace(
`        ) : (
          <AIAssistantWidget />
        )}
      </div>
    </div>
      {/* Mobile Customer Select Modal */}`,
replacement
);

code = code.replace(
`      </AnimatePresence>
    </div>
  );
}

// -----------------------------------------------------------------`,
`      </AnimatePresence>
    </div>
  );
}

// -----------------------------------------------------------------`
);

fs.writeFileSync('src/App.tsx', code);
