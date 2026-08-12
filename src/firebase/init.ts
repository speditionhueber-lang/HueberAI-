import { firebaseConfig } from './config';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, setLogLevel } from 'firebase/firestore';

let firebaseApp: FirebaseApp;

function getFirebaseApp() {
  if (getApps().length === 0) {
    firebaseApp = initializeApp({
      projectId: firebaseConfig.projectId,
      appId: firebaseConfig.appId,
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
    });
  } else {
    firebaseApp = getApp();
  }
  return firebaseApp;
}

export function initializeFirebase() {
  const app = getFirebaseApp();
  setLogLevel('debug');
  const auth = getAuth(app);
  const firestore = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  
  return { firebaseApp: app, auth, firestore };
}
