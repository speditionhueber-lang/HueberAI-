const fs = require('fs');
let code = fs.readFileSync('src/contexts/customer-context.tsx', 'utf8');

if (!code.includes('deleteDoc')) {
  code = code.replace(
    /import \{ collection, addDoc, onSnapshot, doc, updateDoc, query, orderBy \} from 'firebase\/firestore';/,
    "import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';"
  );
  fs.writeFileSync('src/contexts/customer-context.tsx', code);
}
