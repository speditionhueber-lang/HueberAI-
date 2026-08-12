const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
`        ) : (
          <AIAssistantWidget />
        )}
      </div>
    </div>
      {/* Mobile Customer Select Modal */}`,
`        ) : (
          <AIAssistantWidget />
        )}
      </div>
      {/* Mobile Customer Select Modal */}`
);

fs.writeFileSync('src/App.tsx', code);
