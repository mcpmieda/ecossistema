import { Moon, Smartphone, Sun, Sunset, X } from 'lucide-react';
import { lazy, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ROOM_VIEW } from '../home/plans';
import { MANY } from '../sample-data';
import './preview.css';

/*
 * The design's preview (npm run dev:admin-preview, /professores-preview.html): the portal with
 * invented people, a switch for the hour of the day, for the two drawings and for the number of
 * classes, and the same page in a phone. Never built.
 */
const HOURS = {
  manha: ['Manhã', 8 * 60 + 52, Sun],
  tarde: ['Tarde', 14 * 60 + 20, Sunset],
  noite: ['Noite', 19 * 60 + 40, Moon],
} as const;
type Hour = keyof typeof HOURS;
/** From where the real rooms are seen, as the address calls it. */
const ROOM_VIEWS = [
  ['door', 'porta', 'Da porta'],
  ['back', 'fundo', 'Do fundo'],
  ['corner', 'diagonal', 'Diagonal'],
  ['above', 'cima', 'De cima'],
] as const;

const framed = window.self !== window.top;
document.documentElement.toggleAttribute('data-framed', framed);
const asked = new URLSearchParams(location.search);
const askedHour = asked.get('hora');
/** The drawing before this one, kept to compare. */
const BEFORE = asked.get('desenho') === 'anterior';
// Only the drawing in sight is loaded: each has its own sheet.
const Portal = lazy(async () =>
  BEFORE
    ? { default: (await import('../portal')).TeacherPortal }
    : { default: (await import('../home/portal')).HomePortal },
);

const inUse = ROOM_VIEWS.find(([view]) => view === ROOM_VIEW)![1];
const addressOf = (hour: Hour, { many = MANY, before = BEFORE, view = inUse as string } = {}) =>
  `?hora=${hour}&turmas=${many ? 15 : 6}&vista=${view}${before ? '&desenho=anterior' : ''}`;
const visit = (address: string, page = '#hoje') => {
  history.replaceState(null, '', `${address}${page}`);
  location.reload();
};

function Preview() {
  const [hour, setHour] = useState<Hour>(
    askedHour && askedHour in HOURS ? (askedHour as Hour) : 'manha',
  );
  const [started, setStarted] = useState(() => Date.now());
  const [passed, setPassed] = useState(0);
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setPassed(Math.floor((Date.now() - started) / 60_000)), 5_000);
    return () => clearInterval(timer);
  }, [started]);
  return (
    <>
      <Suspense fallback={null}>
        <Portal now={HOURS[hour][1] + passed} />
      </Suspense>
      {framed ? null : (
        <div className="pv-bar" role="group" aria-label="Prévia">
          {[false, true].map((before) => (
            <button
              key={String(before)}
              type="button"
              aria-pressed={before === BEFORE}
              onClick={() => visit(addressOf(hour, { before }))}
            >
              {before ? 'Primeiro desenho' : 'Desenho novo'}
            </button>
          ))}
          {(Object.keys(HOURS) as Hour[]).map((key) => {
            const [name, , Icon] = HOURS[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={key === hour}
                onClick={() => {
                  setHour(key);
                  setStarted(Date.now());
                  setPassed(0);
                }}
              >
                <Icon size={13} aria-hidden="true" />
                {name}
              </button>
            );
          })}
          {[6, 15].map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={MANY === (count === 15)}
              onClick={() => visit(addressOf(hour, { many: count === 15 }))}
            >
              {count} turmas
            </button>
          ))}
          {ROOM_VIEWS.map(([view, address, name]) => (
            <button
              key={view}
              type="button"
              aria-pressed={view === ROOM_VIEW}
              onClick={() => visit(addressOf(hour, { view: address }), '#sala')}
            >
              {name}
            </button>
          ))}
          <button type="button" aria-pressed={phone} onClick={() => setPhone(!phone)}>
            <Smartphone size={13} aria-hidden="true" />
            Celular
          </button>
        </div>
      )}
      {phone ? (
        <div className="pv-phone">
          <iframe
            key={hour}
            title="Portal do Professor no celular"
            src={`${location.pathname}${addressOf(hour)}${location.hash}`}
          />
          <button type="button" aria-label="Fechar o celular" onClick={() => setPhone(false)}>
            <X size={18} />
          </button>
        </div>
      ) : null}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
);
