import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { fetchSeatV1 } from './phone-api-v1';
import { PhoneAppV1 } from './phone-app-v1';
import { preloadVoteSoundV1 } from './phone-sound-v1';
import './phone-v1.css';

// Asked before React starts, so the answer is on its way while the page draws.
const initial = fetchSeatV1();
// The vote's sound comes with the page, never at the press (phone-sound-v1).
preloadVoteSoundV1();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PhoneAppV1 initial={initial} />
  </StrictMode>,
);
