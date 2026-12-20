import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { holdStill } from './services/holdStill';
import './styles/base.css';
import './styles/battle.css';
import './styles/screens.css';

holdStill();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// 通信がなくても 開けるようにする（開発中は 古いファイルが 出ないよう つかわない）
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
