import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// Safe check for opener
let isPopup = false;
try {
  isPopup = window.opener && window.opener !== window;
} catch (e) {
  isPopup = false;
}

const hash = window.location.hash || '';
const hasToken = hash.includes('access_token=') || hash.includes('id_token=');
const hasError = window.location.search.includes('error=') || hash.includes('error=');

if (isPopup && (hasToken || hasError)) {
  if (hasToken) {
    try {
      const params = new URLSearchParams(hash.replace(/^#/, ''));
      const token = params.get('access_token') || params.get('id_token');
      if (token) {
        window.opener.postMessage({
          type: 'MS_OAUTH_TOKEN',
          token: token,
          isAccessToken: !!params.get('access_token')
        }, '*');
        
        setTimeout(() => {
          window.close();
        }, 100);
      }
    } catch (e) {
      console.error(e);
    }
    document.getElementById('root')!.innerHTML = '<div style="padding: 20px; font-family: sans-serif; text-align: center;"><h2>Authentifizierung erfolgreich.</h2><p>Dieses Fenster wird automatisch geschlossen...</p></div>';
  } else if (hasError) {
    document.getElementById('root')!.innerHTML = '<div style="padding: 20px; font-family: sans-serif; text-align: center; color: red;"><h2>Fehler bei der Anmeldung</h2><p>Die Authentifizierung wurde abgebrochen oder ist fehlgeschlagen. Bitte schließen Sie dieses Fenster und versuchen Sie es erneut.</p></div>';
  }
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
