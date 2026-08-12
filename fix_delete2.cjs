const fs = require('fs');
let code = fs.readFileSync('src/contexts/customer-context.tsx', 'utf8');

if (!code.includes('deleteDoc')) {
  code = code.replace(
    'import { \n  collection, \n  getDocs,\n  doc,\n  setDoc,\n  updateDoc,\n  onSnapshot,\n  query,\n  orderBy\n} from \'firebase/firestore\';',
    'import { \n  collection, \n  getDocs,\n  doc,\n  setDoc,\n  updateDoc,\n  deleteDoc,\n  onSnapshot,\n  query,\n  orderBy\n} from \'firebase/firestore\';'
  );
  fs.writeFileSync('src/contexts/customer-context.tsx', code);
}
