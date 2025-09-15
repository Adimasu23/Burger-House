import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './AppSimple.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      const shouldReload = confirm('Update available. Reload now?');
      if (shouldReload) updateSW(true);
    },
    onOfflineReady() {
      console.log('App ready to work offline');
    },
  });
}
