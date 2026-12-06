import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './features/release/release.css';
import { registerOffline } from './features/release/offline';

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
if (document.readyState === 'complete') void registerOffline();
else window.addEventListener('load', () => { void registerOffline(); }, { once: true });
