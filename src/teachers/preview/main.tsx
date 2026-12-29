import { Moon, Smartphone, Sun, Sunset, X } from 'lucide-react';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ROOM_VIEW } from '../home/plans';
import { HomePortal } from '../home/portal';
import { MANY } from '../sample-data';
import './preview.css';

/*
 * The design's preview (npm run dev:admin-preview, /professores-preview.html): the portal with
 * invented people, a switch for the hour of the day and for the number of classes, and the same page
 * in a phone. Never built.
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

const inUse = ROOM_VIEWS.find(([view]) => view === ROOM_VIEW)![1];
const addressOf = (hour: Hour, { many = MANY, view = inUse as string } = {}) =>
  `?hora=${hour}&turmas=${many ? 15 : 6}&vista=${view}`;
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
      <HomePortal now={HOURS[hour][1] + passed} />
      {framed ? null : (
        <div className="pv-bar" role="group" aria-label="Prévia">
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
