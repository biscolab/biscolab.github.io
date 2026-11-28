import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { startConsent } from './lib/consent';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

startConsent();
