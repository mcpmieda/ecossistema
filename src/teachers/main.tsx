import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { forgetPhotoStoreV1 } from '../features/student-photos/photo-store-v1';
import { schoolNowV1 } from '../shared/test-year/test-year-v1';
import { TestYearBarV1 } from '../shared/test-year/test-year-bar-v1';
import { TeachersApp } from './app';
import { isoOf } from './school';
import { backInPlace, signIn, signOut } from './session';
import './home/home.css';

backInPlace();
// A page the browser had put away, brought back whole: whoever was in it may have left since.
addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});

function useClock() {
  const [date, setDate] = useState(schoolNowV1);
  useEffect(() => {
    const opened = isoOf(schoolNowV1());
    const timer = setInterval(() => setDate(schoolNowV1()), 10_000);
    // The portal of a day is not the one of the next: a page left open overnight starts again.
    const seen = () => {
      if (document.visibilityState === 'visible' && isoOf(schoolNowV1()) !== opened)
        location.reload();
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
    await Promise.all([signOut(), forgetPhotoStoreV1()]);
    location.assign('/professores');
  };
  return (
    <TeachersApp
      failed={new URLSearchParams(location.search).has('authError')}
      now={date.getHours() * 60 + date.getMinutes()}
      date={date}
      onSignIn={() => void signIn()}
      onLeave={() => void leave()}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TestYearBarV1 />
    <TeachersPage />
  </StrictMode>,
);
