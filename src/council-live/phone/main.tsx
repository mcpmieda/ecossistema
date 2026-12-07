import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PhoneAppV1 } from './phone-app-v1';
import './phone-v1.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PhoneAppV1 />
  </StrictMode>,
);
