import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { fetchSeatV1 } from './phone-api-v1';
import { PhoneAppV1, ReloadOnCrashV1 } from './phone-app-v1';
import { preloadSoundsV1 } from './phone-sound-v1';
import './phone-v1.css';

// Asked before React starts, so the answer is on its way while the page draws.
const initial = fetchSeatV1();
// The vote's and the result's sounds come with the page, never when they play (phone-sound-v1).
preloadSoundsV1();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ReloadOnCrashV1>
      <PhoneAppV1 initial={initial} />
    </ReloadOnCrashV1>
  </StrictMode>,
);
