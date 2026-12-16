/** Entry: global styles (tokens first), then the app. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/controls.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Dev/QA hook: lets scripts/qa seed a timeline without clicking through the UI.
if (import.meta.env.DEV) {
  window.__appfit = {
    async seed(id) {
      const { buildTimeline } = await import('./seed');
      const { DEMO_USER } = await import('./seed/catalog');
      localStorage.setItem('appfit:state', JSON.stringify(buildTimeline(id)));
      localStorage.setItem('appfit:session', JSON.stringify(DEMO_USER));
    },
  };
}
