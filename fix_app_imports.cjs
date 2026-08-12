const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes("import { get, set } from 'idb-keyval';")) {
  code = code.replace(
    "import React, { useState, useEffect } from 'react';",
    "import React, { useState, useEffect } from 'react';\nimport { get, set } from 'idb-keyval';"
  );
}

fs.writeFileSync('src/App.tsx', code);
