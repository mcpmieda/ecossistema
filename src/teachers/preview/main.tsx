import { Moon, Smartphone, Sun, Sunset, X } from 'lucide-react';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { TeachersPanelV1 } from '../../../shared/teachers/panel-v1';
import { previewPhotosV1 } from '../../adm-preview/photos-preview-v1';
import { TestYearBarV1 } from '../../shared/test-year/test-year-bar-v1';
import { schoolNowV1 } from '../../shared/test-year/test-year-v1';
import { TeachersApp } from '../app';
import { firstWord } from '../school';
import '../home/home.css';
import './preview.css';

/*
 * The portal's preview (npm run dev:admin-preview, /professores-preview.html): the real pages over
 * the preview's own server and invented year, as each of the invented teachers, with a switch for the
 * hour of the day and the same page in a phone. Never built.
 */
const HOURS = {
  manha: ['Manhã', 8 * 60 + 52, Sun],
  tarde: ['Tarde', 14 * 60 + 20, Sunset],
  noite: ['Noite', 19 * 60 + 40, Moon],
} as const;
type Hour = keyof typeof HOURS;

const framed = window.self !== window.top;
document.documentElement.toggleAttribute('data-framed', framed);
const asked = new URLSearchParams(location.search);
const askedHour = asked.get('hora');

/** No photo storage here: with `?synthetic` in the address everybody has the same invented photo. */
const nativeFetch = window.fetch.bind(window);
window.fetch = (input, init) =>
  typeof input === 'string' && input.startsWith('/api/student-photos/')
    ? previewPhotosV1(nativeFetch, input, init)
    : nativeFetch(input, init);
/** Who has access in the invented year, for the preview's own bar. */
const teachers = fetch('/api/gradebook/teachers-panel?ano=2027')
  .then((response) => response.json() as Promise<TeachersPanelV1>)
  .then((panel) => panel.teachers.filter(({ access }) => access));
const visit = (change: Record<string, string>) => {
  for (const [name, value] of Object.entries(change)) asked.set(name, value);
  location.search = asked.toString();
};
/** The preview's session is of the administration: without a teacher it opens as the first one. */
if (!asked.has('professor')) {
  const [first] = await teachers;
  if (first) visit({ professor: first.oid });
}

function Preview() {
  const [hour, setHour] = useState<Hour>(
    askedHour && askedHour in HOURS ? (askedHour as Hour) : 'manha',
  );
  const [started, setStarted] = useState(() => Date.now());
  const [passed, setPassed] = useState(0);
  const [phone, setPhone] = useState(false);
  const [people, setPeople] = useState<{ oid: string; name: string }[]>([]);
  useEffect(() => {
    const timer = setInterval(() => setPassed(Math.floor((Date.now() - started) / 60_000)), 5_000);
    return () => clearInterval(timer);
  }, [started]);
  useEffect(() => void teachers.then(setPeople), []);
  return (
    <>
      {asked.has('professor') ? (
        <TeachersApp
          now={HOURS[hour][1] + passed}
          date={schoolNowV1()}
          onSignIn={() => location.reload()}
          onLeave={() => location.reload()}
        />
      ) : null}
      {framed ? null : (
        <fieldset className="pv-bar" aria-label="Prévia">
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
          {people.map(({ oid, name }) => (
            <button
              key={oid}
              type="button"
              aria-pressed={asked.get('professor') === oid}
              onClick={() => visit({ professor: oid })}
            >
              {firstWord(name)}
            </button>
          ))}
          <button type="button" aria-pressed={phone} onClick={() => setPhone(!phone)}>
            <Smartphone size={13} aria-hidden="true" />
            Celular
          </button>
        </fieldset>
      )}
      {phone ? (
        <div className="pv-phone">
          <iframe
            key={hour}
            title="Portal do Professor no celular"
            src={`${location.pathname}?professor=${asked.get('professor')}&hora=${hour}${location.hash}`}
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
    <TestYearBarV1 />
    <Preview />
  </StrictMode>,
);
