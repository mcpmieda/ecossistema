import { useEffect, useState, type ComponentType } from 'react';
import { forgetPhotoStoreV1, openPhotoStoreV1 } from '../features/student-photos/photo-store-v1';
import { isInTestYearV1, openTestYearV1 } from '../shared/test-year/test-year-v1';
import { Entrance } from './entrance';
import { openSchool, understoodBy } from './school';
import { inPlaceOf, isOut, PortalAwayError, readPortal } from './server';
import { closeLeft, yearChosen } from './session';

/** Why the portal did not open, for whoever is at the door. */
const PROBLEMS: Readonly<Record<number, string>> = {
  403: 'O portal ainda não foi liberado para a sua conta. Fale com a secretaria.',
  404: 'Suas turmas ainda não chegaram do Smecel. Fale com a secretaria.',
};
const FAILED = 'Essa conta não entrou. Use a conta da escola que você usa no Teams.';
const AWAY = 'Não deu para abrir agora. Confira a internet e tente de novo.';
const OLD = 'Para abrir o portal, atualize o iPhone: Ajustes › Geral › Atualização de Software.';

type Pages = ComponentType<{ now: number; onLeave: () => void }>;
type At =
  | { kind: 'asking' | 'signed-out' }
  | { kind: 'refused'; problem: string }
  | { kind: 'in'; Pages: Pages };

/** The photos of the students that this browser keeps for the person are in place as the pages open. The
 * rules are the Centro's (BN-DEC-054): they are of whoever is signed in, the school says of each if it is
 * still the one, and they go with the session. Without them for so long, the pages open and ask. */
const keptPhotos = (owner: string) =>
  Promise.race([openPhotoStoreV1(owner), new Promise((done) => setTimeout(done, 600))]);
/** A school that does not answer for a moment is not closed: it is asked again after so long, and only then is the
 * teacher told. */
const AGAIN_MS = [800, 2500];
async function portalNow() {
  for (const wait of AGAIN_MS) {
    try {
      return await readPortal();
    } catch (cause) {
      if (cause instanceof PortalAwayError && cause.status < 500) throw cause;
      await new Promise((done) => setTimeout(done, wait));
    }
  }
  return readPortal();
}
/** The pages; null when the browser cannot read what they are written in, as an iPhone before iOS 16.4. What did not
 * come fails in another way. */
const pagesNow = async (): Promise<Pages | null> => {
  try {
    return (await import('./home/portal')).HomePortal;
  } catch (cause) {
    if (cause instanceof SyntaxError) return null;
    throw cause;
  }
};
/** Asks the school who this is and, for a teacher with classes, brings the pages: they read what came
 * as they load (`openSchool`), so they only come after it. */
async function enter(): Promise<At> {
  if (!(await closeLeft())) return { kind: 'refused', problem: AWAY };
  try {
    const portal = await portalNow();
    if (!portal.classes.length) return { kind: 'refused', problem: PROBLEMS[404]! };
    openSchool(portal);
    // In the place of a teacher it is somebody else who is signed in.
    if (!inPlaceOf()) await keptPhotos(portal.teacher.oid);
    const Pages = await pagesNow();
    return Pages ? { kind: 'in', Pages } : { kind: 'refused', problem: OLD };
  } catch (cause) {
    const { status, testWeeks } = cause instanceof PortalAwayError ? cause : new PortalAwayError(0);
    if (testWeeks !== null || (isInTestYearV1 && status !== 401 && status !== 0)) {
      // Into the test year, which is open to them, or out of it, closed by now.
      openTestYearV1(testWeeks);
      return { kind: 'asking' };
    }
    if (status === 401 || status === 403) void forgetPhotoStoreV1();
    if (status === 401) return { kind: 'signed-out' };
    return { kind: 'refused', problem: PROBLEMS[status] ?? AWAY };
  }
}
/** With the portal on screen, how often the school is asked if the person is still in. */
const STILL_IN_MS = 30_000;
let entering: Promise<At> | undefined;
/** Who changes the year is already in: its number waits in place of the door. */
const year = yearChosen();

/** The teachers' portal, from its door in. */
export function TeachersApp({
  now,
  date,
  failed = false,
  onSignIn,
  onLeave,
}: Readonly<{
  /** The minute of the day. */
  now: number;
  date: Date;
  /** Microsoft or the school refused the account just now. */
  failed?: boolean;
  onSignIn: () => void;
  onLeave: () => void;
}>) {
  const [at, setAt] = useState<At>({ kind: 'asking' });
  useEffect(() => {
    // Once for the page, also when React draws it twice.
    entering ??= enter();
    void entering.then(setAt);
  }, []);
  const isIn = at.kind === 'in';
  useEffect(() => {
    if (!isIn) return;
    // Opened again, the page would first ask about a grade not sent, with the class still in sight behind
    // the question: it only gives place to the door. That grade waits on the device.
    const ask = async () => {
      if (
        document.visibilityState === 'hidden' ||
        !(await isOut(({ way }) => way && understoodBy(way)))
      )
        return;
      void forgetPhotoStoreV1();
      setAt({ kind: 'signed-out' });
    };
    const timer = setInterval(ask, STILL_IN_MS);
    document.addEventListener('visibilitychange', ask);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', ask);
    };
  }, [isIn]);
  if (at.kind === 'in') return <at.Pages now={now} onLeave={onLeave} />;
  if (at.kind === 'asking' && year) return <output className="tp-turning">{year}</output>;
  let problem: string | undefined;
  if (at.kind === 'refused') problem = at.problem;
  else if (failed && at.kind === 'signed-out') problem = FAILED;
  return (
    <Entrance
      now={now}
      date={date}
      asking={at.kind === 'asking'}
      problem={problem}
      onEnter={onSignIn}
    />
  );
}
