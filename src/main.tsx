import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const handleBeforePrint = () => {
  document.documentElement.classList.add('is-printing');
};

const handleAfterPrint = () => {
  document.documentElement.classList.remove('is-printing');
};

window.addEventListener('beforeprint', handleBeforePrint);
window.addEventListener('afterprint', handleAfterPrint);

const mediaQueryList = window.matchMedia('print');
const handlePrintMediaChange = (e: MediaQueryListEvent) => {
  if (e.matches) {
    handleBeforePrint();
  } else {
    handleAfterPrint();
  }
};
mediaQueryList.addEventListener('change', handlePrintMediaChange);

createRoot(document.getElementById('root')!).render(
  <App />
);
