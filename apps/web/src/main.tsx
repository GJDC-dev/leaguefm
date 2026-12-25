/** Startpunt van de website: zet de Counter op de pagina. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Counter } from './Counter';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Counter />
  </StrictMode>,
);
