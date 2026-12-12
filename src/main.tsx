import { initBotId } from 'botid/client/core';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { BOTID_PROTECTED_ROUTES } from './config/botid';
import App from './App.tsx';
import './index.css';

// Initialize Vercel BotID client-side protection before mounting the app.
// In local development (NODE_ENV === 'development'), initBotId is a safe no-op;
// on Vercel deployments, it automatically attaches BotID headers to protected routes.
initBotId({
  protect: BOTID_PROTECTED_ROUTES,
});

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
