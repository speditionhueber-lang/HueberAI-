import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        try {
          const tokenDoc = await getDoc(doc(db, 'settings', 'google_drive_auth'));
          if (tokenDoc.exists()) {
            const data = tokenDoc.data();
            if (data.accessToken && data.expiresAt > Date.now()) {
              cachedAccessToken = data.accessToken;
              if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
              return;
            }
          }
        } catch (e) {
          console.warn("Could not fetch Drive token from Firestore (maybe offline or permissions).");
        }
        
        // Try auto-refresh if token expired but user wants to stay logged in
        if (localStorage.getItem('drive_auto_login') === 'true') {
           try {
             const res = await googleSignIn(true);
             if (res && res.accessToken && onAuthSuccess) {
               onAuthSuccess(user, res.accessToken);
               return;
             }
           } catch(err) {
             console.log("Silent refresh failed", err);
           }
        }

        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (silent = false): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    if (!silent) {
      provider.setCustomParameters({ prompt: 'consent' });
    } else {
      provider.setCustomParameters({ prompt: 'none' });
    }
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }
    cachedAccessToken = credential.accessToken;
    localStorage.setItem('drive_auto_login', 'true');
    
    // Save to firestore for cross-PC sharing (expires in ~1 hour)
    try {
      await setDoc(doc(db, 'settings', 'google_drive_auth'), {
        accessToken: cachedAccessToken,
        expiresAt: Date.now() + 3500 * 1000
      });
    } catch (e) {
      console.warn("Could not save Drive token to Firestore (maybe offline or permissions).");
    }
    
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    if (silent) {
       localStorage.removeItem('drive_auto_login');
    }
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  if (cachedAccessToken) return cachedAccessToken;
  try {
    const tokenDoc = await getDoc(doc(db, 'settings', 'google_drive_auth'));
    if (tokenDoc.exists()) {
      const data = tokenDoc.data();
      if (data.accessToken && data.expiresAt > Date.now()) {
        cachedAccessToken = data.accessToken;
        return cachedAccessToken;
      }
    }
  } catch (e) {}
  return null;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  try {
    await setDoc(doc(db, 'settings', 'google_drive_auth'), { accessToken: null, expiresAt: 0 });
  } catch (e) {}
};
