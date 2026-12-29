import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { forgetPhotoStoreV1 } from '../features/student-photos/photo-store-v1';
import { TeachersApp } from './app';
import { isoOf } from './school';
import './home/home.css';

/** Where the sign-in comes back to is fixed on the server, by this name. */
const SIGN_IN = '/auth/login?para=professores';
const SIGN_OUT = '/auth/logout?para=professores';

function useClock() {
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    const opened = isoOf(new Date());
    const timer = setInterval(() => setDate(new Date()), 10_000);
    // The portal of a day is not the one of the next: a page left open overnight starts again.
    const seen = () => {
      if (document.visibilityState === 'visible' && isoOf(new Date()) !== opened) location.reload();
    };
    document.addEventListener('visibilitychange', seen);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', seen);
    };
  }, []);
  return date;
}

function TeachersPage() {
  const date = useClock();
  const leave = async () => {
    await Promise.all([
      fetch(SIGN_OUT, { method: 'POST', redirect: 'manual' }).catch(() => undefined),
      forgetPhotoStoreV1(),
    ]);
    location.assign('/professores');
  };
  return (
    <TeachersApp
      failed={new URLSearchParams(location.search).has('authError')}
      now={date.getHours() * 60 + date.getMinutes()}
      date={date}
      onSignIn={() => location.assign(SIGN_IN)}
      onLeave={() => void leave()}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TeachersPage />
  </StrictMode>,
);
