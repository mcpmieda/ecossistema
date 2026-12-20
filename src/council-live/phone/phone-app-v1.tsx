import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button, Card, Chip, Input, Label, Spinner, TextField } from '@heroui/react';
import { ArrowRight, Check } from 'lucide-react';
import {
  COUNCIL_LIVE_ALPHABET_V1,
  COUNCIL_LIVE_LIMITS_V1,
  councilLiveExtrasKeyV1,
  isCouncilLiveCodeV1,
  isCouncilLiveNameV1,
} from '../../../shared/gradebook-contracts/council/council-live-basics-v1';
import type {
  CouncilLiveChoiceV1,
  CouncilLiveRoleV1,
  CouncilLiveSeatV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import {
  chairV1,
  connectSeatV1,
  fetchSeatV1,
  joinV1,
  leaveV1,
  voteV1,
  type PhoneResultV1,
} from './phone-api-v1';
import { IncidentsSheetV1, SubjectSheetV1, YearSheetV1 } from './phone-detail-v1';
import { SCHOOL_CREST_V1, SchoolCoinV1 } from '../../shared/brand/school-coin-v1';
import {
  playResultSoundV1,
  playVoteSoundV1,
  resultArrivedV1,
  type DrawnResultV1,
} from './phone-sound-v1';
import { ConfettiV1 } from '../confetti-v1';
import {
  ChoicesV1,
  EndedV1,
  IdleV1,
  NoticeV1,
  outcomeOf,
  PhotoV1,
  ProgressV1,
  ResultV1,
  ROLES_V1,
  SeatV1,
  StudentCardV1,
  TiebreakV1,
  WaitV1,
  WatchingV1,
  type DecidedV1,
  type DeckV1,
} from './phone-views-v1';

type ViewV1 =
  | { readonly kind: 'loading' }
  /** `code` the room just left; `leaveFirst`, a seat in another room still to leave. */
  | { readonly kind: 'entry'; readonly code?: string; readonly leaveFirst?: boolean }
  /** `entering`: right after Entrar, until the room's next view. */
  | { readonly kind: 'seat'; readonly seat: CouncilLiveSeatV1; readonly entering?: true }
  | { readonly kind: 'ended' };

const JOIN_ERRORS: Partial<Record<PhoneResultV1['state'], string>> = {
  'not-found': 'Código não encontrado',
  full: 'A sala está cheia',
  ended: 'Esta reunião já terminou',
};
/** This phone's mark of its entry into a room, kept on the phone (no name, nothing typed) until
 * it is in: trying again after an answer lost, also from the QR read again in another tab, gets
 * back the seat the room made instead of a second one. */
function entryKeyV1(code: string) {
  try {
    const kept = JSON.parse(localStorage.getItem(ENTRY_KEY_V1) ?? 'null') as {
      code?: unknown;
      key?: unknown;
    } | null;
    if (kept?.code === code && typeof kept.key === 'string') return kept.key;
  } catch {
    // Nothing kept, or not readable.
  }
  if (entryV1?.code === code) return entryV1.key;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const key = btoa(String.fromCodePoint(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
  entryV1 = { code, key };
  try {
    localStorage.setItem(ENTRY_KEY_V1, JSON.stringify(entryV1));
  } catch {
    // Without the phone's storage, this page still tries the same entry again.
  }
  return key;
}
/** In the room: the mark has done its part. */
function enteredV1() {
  entryV1 = null;
  try {
    localStorage.removeItem(ENTRY_KEY_V1);
  } catch {
    // Not kept.
  }
}
const ENTRY_KEY_V1 = 'council-live-entry';
let entryV1: { readonly code: string; readonly key: string } | null = null;

/** Why the room did not take this phone in. */
function joinErrorV1(result: Exclude<PhoneResultV1, { state: 'ready' }>, typed: string) {
  if (result.state !== 'director-taken')
    return JOIN_ERRORS[result.state] ?? 'Sem conexão. Tente de novo.';
  const director = result.director ?? 'Alguém';
  // The same first name: the director back on another phone, whose seat the coordinator takes out.
  return firstNameOfV1(typed) === firstNameOfV1(director)
    ? `${director} já entrou como diretor. Peça à coordenação para tirar o lugar antigo.`
    : `${director} já entrou como diretor na reunião.`;
}

/** The role chosen last time on this phone, kept as its index in `ROLES_V1` (nothing typed is
 * kept), so the next meeting has it ready. */
const ROLE_KEY_V1 = 'council-live-role-v3';
function rememberedRoleV1(): CouncilLiveRoleV1 | null {
  try {
    const kept = localStorage.getItem(ROLE_KEY_V1);
    return kept === null ? null : (ROLES_V1[Number(kept)]?.role ?? null);
  } catch {
    return null;
  }
}
function rememberRoleV1(role: CouncilLiveRoleV1) {
  try {
    localStorage.setItem(ROLE_KEY_V1, String(ROLES_V1.findIndex((item) => item.role === role)));
  } catch {
    // Private mode or full: the next meeting asks again.
  }
}

/** The room's code in the QR's link (`#ABC234`), if any. */
function linkedCodeV1() {
  const code = location.hash.slice(1).trim().toUpperCase();
  return isCouncilLiveCodeV1(code) ? code : null;
}

/** The screen stays on during the meeting; a browser that refuses just lets it sleep. */
let awakeV1: WakeLockSentinel | null = null;
async function keepAwake() {
  try {
    awakeV1 = (await navigator.wakeLock?.request('screen')) ?? null;
  } catch {
    // Refused (battery saver, no user gesture): nothing to show.
  }
}
/** Out of the room, the screen sleeps as the phone says again. */
function letSleepV1() {
  void awakeV1?.release().catch(() => undefined);
  awakeV1 = null;
}

/** Which extras the screen has (photo, trimesters, the year), as the room counts them: it does
 * not send them again. */
const extrasKeyOf = (seat: CouncilLiveSeatV1 | null) => councilLiveExtrasKeyV1(seat?.card ?? null);

/** The room sends the student's extras once: a later seat of the same student keeps them. */
function withExtrasV1(current: CouncilLiveSeatV1, next: CouncilLiveSeatV1): CouncilLiveSeatV1 {
  const before = current.card;
  const card = next.card;
  if (!card || !before) return next;
  if (before.classId !== card.classId || before.studentId !== card.studentId) return next;
  return {
    ...next,
    card: {
      ...card,
      photo: card.photo ?? before.photo,
      attendance: card.attendance ?? before.attendance,
      incidents: card.incidents ?? before.incidents,
      components: card.components.map((component) => ({
        ...component,
        terms:
          component.terms ??
          before.components.find((item) => item.subject === component.subject)?.terms,
      })),
    },
  };
}

const sameStudent = (a: CouncilLiveSeatV1['card'], b: CouncilLiveSeatV1['card']) =>
  a?.classId === b?.classId && a?.studentId === b?.studentId;
const movesV1 = () =>
  !matchMedia('(prefers-reduced-motion: reduce)').matches && document.visibilityState === 'visible';
/** Another student of the class, as on the Centro: going down the queue, the card on top goes to
 * the pile at the left and the next rises from the pile at the right; going `back` up, the other
 * way (the browser's view transition; at once without it). */
function slideV1(apply: () => void, back: boolean) {
  if (!document.startViewTransition || !movesV1()) return apply();
  // Both pictures at the top of the page, so the cards move only along the pile.
  window.scrollTo(0, 0);
  document.documentElement.dataset.phStep = back ? 'previous' : 'next';
  // A next student before this move ends skips it (the update still runs): no error to report.
  document.startViewTransition(() => flushSync(apply)).ready.catch(() => undefined);
}
/** How long the pile of the class before takes to leave. */
const SWITCH_MS_V1 = 1200;
/** How long the notice of a vote that came too late stays. */
const MISSED_MS_V1 = 6_000;

/** What the room says reaches the screen only while in the room: an answer still on its way after
 * leaving (or after the end) never brings the room back. A seat older than the one on screen
 * (overtaken by a later answer, a vote's, which goes without the extras) only gives the photo or
 * the trimesters the screen lacks. Offline or no service keeps what is on screen. */
function nextViewV1(current: ViewV1, result: PhoneResultV1): ViewV1 {
  if (current.kind !== 'seat') return current;
  if (result.state === 'ended' || result.state === 'not-found') return { kind: 'ended' };
  if (result.state === 'not-authorized') return { kind: 'entry' };
  if (result.state !== 'ready') return current;
  const older =
    current.seat.code === result.seat.code && current.seat.revision > result.seat.revision;
  if (!older) return { kind: 'seat', seat: withExtrasV1(current.seat, result.seat) };
  const seat = withExtrasV1(result.seat, current.seat);
  return extrasKeyOf(seat) === extrasKeyOf(current.seat) ? current : { kind: 'seat', seat };
}

const keyOfV1 = (card: { readonly classId: number; readonly studentId: number }) =>
  `${card.classId}:${card.studentId}`;
/** What this phone saw decided, in the order decided, for the pile and the end of the meeting
 * (nothing kept once the page closes). The room's clearings newer than `applied` take their
 * student, or their whole class, off the list; the student on screen stays on it only while
 * decided (one still decided always comes back revealed). Gives the newest clearing applied. */
function trackDecidedV1(
  decided: Map<string, DecidedV1[number]>,
  applied: number,
  seat: CouncilLiveSeatV1,
): number {
  for (const clear of seat.cleared.filter((item) => item.n > applied))
    for (const item of decided.values())
      if (
        clear.classId === null ||
        (item.classId === clear.classId &&
          (clear.studentId === null ||
            item.key === keyOfV1({ classId: clear.classId, studentId: clear.studentId })))
      )
        decided.delete(item.key);
  const card = seat.card;
  if (card) {
    const key = keyOfV1(card);
    const outcome = outcomeOf(seat.result, seat.tiebreak);
    const photo = card.photo ?? decided.get(key)?.photo ?? null;
    if (outcome) {
      // A decided student shown again keeps its place in the pile (`set` keeps a key's place).
      const { classId, classLabel, name } = card;
      decided.set(key, { key, classId, classLabel, name, photo, outcome });
    } else decided.delete(key);
  }
  return Math.max(applied, ...seat.cleared.map((item) => item.n));
}

/** The class's students in the order this phone saw them, by class: the queue as far as the phone
 * knows it (the room sends only the student on screen). */
type SeenV1 = Map<number, string[]>;
function seeV1(seen: SeenV1, card: { readonly classId: number; readonly studentId: number }) {
  const keys = seen.get(card.classId) ?? [];
  if (!keys.includes(keyOfV1(card))) seen.set(card.classId, [...keys, keyOfV1(card)]);
}
/** Whether the next student comes before the one on screen in the class's queue. */
function goesBackV1(
  seen: SeenV1,
  from: { readonly classId: number; readonly studentId: number },
  to: { readonly classId: number; readonly studentId: number },
) {
  const keys = seen.get(from.classId) ?? [];
  const at = keys.indexOf(keyOfV1(to));
  return at >= 0 && at < keys.indexOf(keyOfV1(from));
}

/** How long the confetti flies (its longest delay and flight, `confetti-v1.css`). */
const CONFETTI_MS_V1 = 1_900;

/** The card on screen turning green or red (the coordinator showed the result): its sound, and
 * confetti when it is green. The count of confetti thrown, as the key of the next one. */
function useResultCueV1(seat: CouncilLiveSeatV1 | null) {
  const drawnResult = useRef<DrawnResultV1>(null);
  const [confetti, setConfetti] = useState(0);
  const cardKey = seat?.card ? keyOfV1(seat.card) : null;
  const outcomeNow = seat ? outcomeOf(seat.result, seat.tiebreak) : null;
  useEffect(() => {
    const now = cardKey === null ? null : { key: cardKey, outcome: outcomeNow };
    const arrived = resultArrivedV1(drawnResult.current, now);
    drawnResult.current = now;
    if (!arrived) return;
    playResultSoundV1(arrived);
    if (arrived === 'approved') setConfetti((n) => n + 1);
  }, [cardKey, outcomeNow]);
  // Gone once thrown: drawn again (the voting screen left and entered), it would burst again.
  useEffect(() => {
    if (!confetti) return;
    const done = setTimeout(() => setConfetti(0), CONFETTI_MS_V1);
    return () => clearTimeout(done);
  }, [confetti]);
  return confetti;
}

/** The seat's card on its pile, as on the Centro. */
function deckOfV1(seat: CouncilLiveSeatV1): DeckV1 {
  return {
    card: seat.card!,
    outcome: outcomeOf(seat.result, seat.tiebreak),
    result: seat.result,
  };
}

/** The card on screen: the class's pile leaving under it while another class comes, and the
 * confetti of a student just approved over it. */
function StageV1({
  seat,
  card,
  leaving,
  confetti,
}: Readonly<{
  seat: CouncilLiveSeatV1;
  card: NonNullable<CouncilLiveSeatV1['card']>;
  leaving: DeckV1 | null;
  confetti: number;
}>) {
  return (
    <div className="ph-stage" data-switch={leaving ? '' : undefined}>
      {leaving ? (
        <StudentCardV1
          key={keyOfV1(leaving.card)}
          deck={leaving}
          leaving
          onSubject={noopV1}
          onYear={noopV1}
          onIncidents={noopV1}
        />
      ) : null}
      <StudentV1 key={keyOfV1(card)} deck={deckOfV1(seat)} />
      {confetti ? <ConfettiV1 key={confetti} /> : null}
    </div>
  );
}

export function PhoneAppV1({ initial }: { readonly initial?: Promise<PhoneResultV1> }) {
  const [view, setView] = useState<ViewV1>({ kind: 'loading' });
  const [connected, setConnected] = useState(true);
  /** The first name of the student this phone's vote reached too late, for a while. */
  const [missed, setMissed] = useState<string | null>(null);
  const missedFor = useRef<ReturnType<typeof setTimeout>>(undefined);
  const miss = useCallback((student: string) => {
    clearTimeout(missedFor.current);
    setMissed(student);
    missedFor.current = setTimeout(() => setMissed(null), MISSED_MS_V1);
  }, []);
  useEffect(() => () => clearTimeout(missedFor.current), []);
  const seatRef = useRef<CouncilLiveSeatV1 | null>(null);
  const seatNow = view.kind === 'seat' ? view.seat : null;
  seatRef.current = seatNow;

  /** The students this phone saw decided (`trackDecidedV1`). */
  const decided = useRef(new Map<string, DecidedV1[number]>());
  /** The students this phone saw, by class (`seeV1`). */
  const seen = useRef<SeenV1>(new Map());
  /** The room the list above is of, and the newest of its clearings the list took in. */
  const decidedRoom = useRef<string | null>(null);
  const clearedSeen = useRef(0);
  const named = useRef<CouncilLiveSeatV1['me'] | null>(null);
  /** The pile of the class before, while it leaves for the next class's. */
  const [leaving, setLeaving] = useState<DeckV1 | null>(null);
  const switching = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The newest seat on its way to the screen: what a later answer is compared with, before
   * React has drawn it. */
  const target = useRef<CouncilLiveSeatV1 | null>(null);
  /** This phone's vote on its way, kept across the ballot's screens of the same student. */
  const queue = useRef<VoteQueueV1>({ student: '', wanted: null, sending: false, show: null });
  const apply = useCallback((result: PhoneResultV1) => {
    const update = () => setView((current) => nextViewV1(current, result));
    if (result.state !== 'ready') {
      if (result.state !== 'offline' && result.state !== 'unavailable') target.current = null;
      update();
      return;
    }
    const shown = target.current ?? seatRef.current;
    const older = shown?.code === result.seat.code && shown.revision > result.seat.revision;
    if (!older) target.current = result.seat;
    const next = result.seat.card;
    if (older || !shown?.card || !next || sameStudent(shown.card, next)) return update();
    clearTimeout(switching.current);
    setLeaving(null);
    if (shown.card.classId === next.classId)
      return slideV1(update, goesBackV1(seen.current, shown.card, next));
    // Another class: the whole pile leaves to the left while the new one comes from the right.
    const drawn = seatRef.current;
    if (drawn?.card && movesV1()) {
      setLeaving(deckOfV1(drawn));
      switching.current = setTimeout(() => setLeaving(null), SWITCH_MS_V1);
    }
    update();
  }, []);
  const askSeat = useCallback(() => fetchSeatV1(extrasKeyOf(seatRef.current)), []);
  /** A change of chair is on its way: one at a time. */
  const sitting = useRef(false);
  if (view.kind === 'seat') {
    named.current = view.seat.me;
    clearedSeen.current = trackDecidedV1(decided.current, clearedSeen.current, view.seat);
    if (view.seat.card) seeV1(seen.current, view.seat.card);
  }

  const confetti = useResultCueV1(seatNow);

  // A reload while in the room goes straight back to it; without network yet (a weak Wi-Fi) the
  // page asks again instead of showing the entry, which would make a second seat. Another room's
  // seat (a meeting before) leads to the entry of the QR's room, and is left once the person
  // enters this one: a link alone never takes anyone out. The request leaves with the page
  // (`initial`).
  useEffect(() => {
    let stopped = false;
    void (async () => {
      let result = await (initial ?? fetchSeatV1());
      while (!stopped && (result.state === 'offline' || result.state === 'unavailable')) {
        await new Promise((resolve) => setTimeout(resolve, 2_000));
        result = await fetchSeatV1();
      }
      if (stopped) return;
      const linked = linkedCodeV1();
      if (result.state !== 'ready') setView({ kind: 'entry' });
      else if (!linked || linked === result.seat.code) {
        decidedRoom.current = result.seat.code;
        target.current = result.seat;
        setView({ kind: 'seat', seat: result.seat });
      } else setView({ kind: 'entry', leaveFirst: true });
    })();
    return () => {
      stopped = true;
    };
  }, [initial]);

  // A QR read while the page is open may land in this same tab with only the code changed: the
  // page starts over, so the code is checked as on any opening.
  useEffect(() => {
    const reload = () => location.reload();
    window.addEventListener('hashchange', reload);
    return () => window.removeEventListener('hashchange', reload);
  }, []);

  const seated = view.kind === 'seat';
  useEffect(() => {
    if (!seated) return;
    // The code of the QR's link served its purpose: the seat's cookie brings this phone back while
    // the room lasts, and a page opened again from the history, once out, asks for the code.
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    // A page reopened straight into the room (reloaded, or brought back by the system).
    void keepAwake();
    const poll = () =>
      askSeat().then((result) => {
        apply(result);
        return result.state !== 'offline' && result.state !== 'unavailable';
      });
    const live = connectSeatV1({
      seat: (seat) => apply({ state: 'ready', seat }),
      ended: () => apply({ state: 'ended' }),
      removed: () => apply({ state: 'not-authorized' }),
      connected: setConnected,
      poll,
    });
    // A phone back from sleep or from another app may hold a dead socket.
    const wake = () => {
      if (document.visibilityState !== 'visible') return;
      void poll();
      live.reopen();
      void keepAwake();
    };
    const shown = (event: PageTransitionEvent) => {
      if (event.persisted) wake();
    };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    window.addEventListener('pageshow', shown);
    return () => {
      live.close();
      setConnected(true);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
      window.removeEventListener('pageshow', shown);
    };
  }, [seated, apply, askSeat]);

  const over = view.kind === 'ended' || (view.kind === 'seat' && view.seat.phase === 'ended');
  useEffect(() => {
    if (over) letSleepV1();
  }, [over]);

  if (view.kind === 'loading') return <SplashV1 />;
  if (view.kind === 'ended' || (view.kind === 'seat' && view.seat.phase === 'ended'))
    return <EndedV1 me={named.current} decided={[...decided.current.values()]} />;
  if (view.kind === 'entry')
    return (
      <EntryV1
        code={view.code}
        leaveFirst={view.leaveFirst ?? false}
        onSeat={(seat) => {
          // Back in the same room (after Sair), the list goes on.
          if (decidedRoom.current !== seat.code) {
            decided.current.clear();
            seen.current.clear();
            clearedSeen.current = 0;
          }
          decidedRoom.current = seat.code;
          target.current = seat;
          setView({ kind: 'seat', seat, entering: true });
        }}
      />
    );
  // The entry shows once out: the seat's cookie, cleared on the way back, never wipes a new one.
  // A leave that never reached the room is tried again before the next entry.
  const code = view.seat.code;
  const leave = async () => {
    setView({ kind: 'loading' });
    const left = await leaveV1();
    target.current = null;
    letSleepV1();
    setView({ kind: 'entry', code, leaveFirst: !left });
  };
  const sit = async (chair: number) => {
    if (sitting.current) return;
    sitting.current = true;
    const result = await chairV1(chair);
    sitting.current = false;
    // Refused (someone sat there first, or the meeting went on): the room as the server has it.
    apply(result.state === 'invalid-request' ? await askSeat() : result);
  };
  const card = view.seat.card;
  return (
    <>
      <NoticeV1 offline={!connected} missed={missed} />
      {view.seat.phase === 'running' && card ? (
        <SeatV1
          seat={view.seat}
          card={card}
          status={statusOfV1(view.seat)}
          onLeave={() => void leave()}
        >
          <StageV1 seat={view.seat} card={card} leaving={leaving} confetti={confetti} />
          <BallotV1
            key={`${keyOfV1(card)}:${view.seat.ballot}:${view.seat.result !== null}:${view.seat.tiebreak === 'ask'}`}
            seat={view.seat}
            queue={queue.current}
            apply={apply}
            askSeat={askSeat}
            onMissed={miss}
          />
        </SeatV1>
      ) : (
        <WaitV1
          seat={view.seat}
          entering={view.entering ?? false}
          onChair={(chair) => void sit(chair)}
          onLeave={() => void leave()}
        />
      )}
    </>
  );
}

const WORDS_V1 = { approved: 'Aprovado', rejected: 'Reprovado' } as const;
/** What a screen reader hears of the vote: the decision, the tie (never each vote) or why there is
 * none. */
function statusOfV1(seat: CouncilLiveSeatV1) {
  if (seat.card?.notice) return `Para conhecimento: ${seat.card.notice}`;
  if (seat.tiebreak === 'ask') return 'Empate: escolha o desempate';
  if (seat.tiebreak === 'wait') return 'Empate: aguardando o desempate do diretor';
  if (!seat.result) return '';
  const outcome = outcomeOf(seat.result, seat.tiebreak);
  const word = outcome ? WORDS_V1[outcome] : 'Empate';
  return `Decisão do Conselho: ${word}, ${seat.result.approve} a ${seat.result.reject}`;
}

const noopV1 = () => undefined;

/** The student's card and what opens from it; the page goes back to the top for each student. */
function StudentV1({ deck }: { readonly deck: DeckV1 }) {
  const { card } = deck;
  const [subject, setSubject] = useState<string | null>(null);
  const [year, setYear] = useState(false);
  const [incidents, setIncidents] = useState(false);
  const [photo, setPhoto] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      <StudentCardV1
        deck={deck}
        onPhoto={() => setPhoto(true)}
        onSubject={setSubject}
        onYear={() => setYear(true)}
        onIncidents={() => setIncidents(true)}
      />
      <PhotoV1 card={card} open={photo} onClose={() => setPhoto(false)} />
      <SubjectSheetV1
        component={card.components.find((item) => item.subject === subject) ?? null}
        onClose={() => setSubject(null)}
      />
      <YearSheetV1 card={card} open={year} onClose={() => setYear(false)} />
      <IncidentsSheetV1 card={card} open={incidents} onClose={() => setIncidents(false)} />
    </>
  );
}

/** What the page shows before it knows whether this phone is already in a room: the crest as the
 * HTML paints it before the script arrives, so nothing jumps, then turning. */
function SplashV1() {
  return (
    <main className="ph-splash" aria-busy="true">
      <SchoolCoinV1 front="/icon-192.png" className="ph-splash__crest" />
      <p className="ph-splash__title">Conselho de Classe</p>
    </main>
  );
}

function EntryV1({
  code: left,
  leaveFirst,
  onSeat,
}: {
  readonly code: string | undefined;
  readonly leaveFirst: boolean;
  readonly onSeat: (seat: CouncilLiveSeatV1) => void;
}) {
  const [code, setCode] = useState(() => linkedCodeV1() ?? left ?? '');
  // Only a code from this page's link is shown fixed; the room just left comes filled in.
  const [askCode, setAskCode] = useState(() => linkedCodeV1() === null);
  const stale = useRef(leaveFirst);
  const [name, setName] = useState('');
  const [role, setRole] = useState(rememberedRoleV1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = isCouncilLiveCodeV1(code) && isCouncilLiveNameV1(name.trim()) && role !== null;

  const enter = async () => {
    if (!ready || busy) return;
    // Asked inside the tap: browsers grant the wake lock only to a user gesture.
    void keepAwake();
    setBusy(true);
    setError(null);
    // The seat of the meeting before goes first, so its cookie never wipes this one's.
    if (stale.current) {
      if (!(await leaveV1())) {
        letSleepV1();
        setBusy(false);
        setError('Sem conexão. Tente de novo.');
        return;
      }
      stale.current = false;
    }
    let result = await joinV1(code, name.trim(), role, entryKeyV1(code));
    // The room may have taken the seat while its answer was lost: the seat's cookie says so, and
    // trying again would make a second seat.
    if (result.state === 'offline' || result.state === 'unavailable') {
      const mine = await fetchSeatV1();
      if (mine.state === 'ready' && mine.seat.code === code && mine.seat.me.role === role)
        result = mine;
    }
    setBusy(false);
    if (result.state !== 'ready') letSleepV1();
    if (result.state === 'ready') {
      enteredV1();
      rememberRoleV1(role);
      return onSeat(result.seat);
    }
    if (result.state === 'not-found' || result.state === 'ended') setAskCode(true);
    setError(joinErrorV1(result, name.trim()));
  };

  return (
    <form
      className="ph-page ph-entry"
      onSubmit={(event) => {
        event.preventDefault();
        void enter();
      }}
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <img src={SCHOOL_CREST_V1} alt="" className="ph-entry__crest" />
        <h1 className="m-0 text-2xl font-semibold tracking-tight">Conselho de Classe</h1>
        <p className="m-0 text-sm text-muted">Votação pelo celular</p>
      </div>
      <Card className="gap-5 p-5">
        {askCode ? (
          <TextField
            className="flex flex-col gap-1.5"
            value={code}
            onChange={(value) =>
              setCode(
                [...value.toUpperCase()]
                  .filter((char) => COUNCIL_LIVE_ALPHABET_V1.includes(char))
                  .join('')
                  .slice(0, 6),
              )
            }
          >
            <Label>Código da reunião</Label>
            <Input
              className="ph-entry__input ph-entry__input--code"
              placeholder="ABC234"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
          </TextField>
        ) : (
          <div className="ph-entry__ticket">
            <div>
              <p className="m-0 text-xs text-muted">Reunião</p>
              <p className="m-0 text-lg font-semibold tracking-[0.2em] tabular-nums">{code}</p>
            </div>
            <Chip color="success" variant="soft" size="sm">
              <Check size={13} aria-hidden="true" />
              <Chip.Label>Código do link</Chip.Label>
            </Chip>
          </div>
        )}
        <TextField
          className="flex flex-col gap-1.5"
          value={name}
          onChange={setName}
          maxLength={COUNCIL_LIVE_LIMITS_V1.name}
        >
          <Label>Seu nome</Label>
          <Input
            className="ph-entry__input"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
          />
        </TextField>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 p-0 text-sm font-medium">Quem é você</legend>
          <div className="grid gap-2">
            {ROLES_V1.map(({ role: each, label, hint, Icon }) => {
              const on = role === each;
              return (
                <label key={each} className="ph-role" data-on={on || undefined}>
                  <input
                    type="radio"
                    name="role"
                    className="sr-only"
                    value={each}
                    checked={on}
                    onChange={() => {
                      setRole(each);
                      setError(null);
                    }}
                  />
                  <span className="ph-role__icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col text-left">
                    <span className="font-semibold">{label}</span>
                    <span className="text-xs text-muted">{hint}</span>
                  </span>
                  <span className="ph-role__mark" aria-hidden="true">
                    {on ? <Check size={14} strokeWidth={3} /> : null}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        {error ? (
          <p className="ph-error" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" fullWidth isDisabled={!ready} isPending={busy}>
          {busy ? (
            <Spinner size="sm" color="current" aria-label="Entrando" />
          ) : (
            <>
              Entrar
              <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </Button>
      </Card>
    </form>
  );
}

/** The sheet's height kept on the page, so the card always scrolls clear of it. */
function measureSheetV1(node: HTMLElement | null) {
  const page = node?.parentElement;
  if (!node || !page) return;
  const observer = new ResizeObserver(() =>
    page.style.setProperty('--ballot-room', `${node.offsetHeight}px`),
  );
  observer.observe(node);
  return () => observer.disconnect();
}

type VoteV1 = { readonly choice: CouncilLiveChoiceV1; readonly tiebreak: boolean };
/** The vote on its way for one student: the choice to send (as a vote or as the tie-break), while
 * one is being sent, and the ballot on screen to tell when it arrived. */
type VoteQueueV1 = {
  student: string;
  wanted: VoteV1 | null;
  sending: boolean;
  show: ((choice: CouncilLiveChoiceV1 | null) => void) | null;
};

/**
 * Remounted for each student, each ballot state, the result shown and the tie-break asked; the
 * vote on its way stays with the student (`queue`), so the new screen shows it and a new tap joins
 * it. Each phone sees how many voted, and the counts only once the coordinator shows them: nobody
 * votes following the others. The result closes the vote (until the coordinator clears it); only
 * even votes still ask the director, who votes or not, for the tie-break, final once given.
 */
function BallotV1({
  seat,
  queue,
  apply,
  askSeat,
  onMissed,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly queue: VoteQueueV1;
  readonly apply: (result: PhoneResultV1) => void;
  readonly askSeat: () => Promise<PhoneResultV1>;
  /** This phone's vote did not count: the result came first, or another student. */
  readonly onMissed: (student: string) => void;
}) {
  const studentId = seat.card?.studentId ?? 0;
  const classId = seat.card?.classId ?? 0;
  const student = `${classId}:${studentId}`;
  // Another student: what was on its way for the one before stops there.
  if (queue.student !== student) Object.assign(queue, { student, wanted: null, sending: false });
  const [pending, setPending] = useState<CouncilLiveChoiceV1 | null>(() =>
    queue.sending ? (queue.wanted?.choice ?? null) : null,
  );
  useEffect(() => {
    queue.show = setPending;
    return () => {
      if (queue.show === setPending) queue.show = null;
    };
  }, [queue]);
  const votes = seat.me.votes;
  const asked = seat.tiebreak === 'ask';
  const revealed = seat.result !== null;
  // The vote opened, or the tie-break is asked: a phone on the table calls its owner.
  const calls = seat.ballot === 'open' && ((votes && !revealed && !seat.mine) || asked);
  useEffect(() => {
    if (calls) navigator.vibrate?.([40, 70, 40]);
  }, [calls]);

  // One vote on its way at a time, the last choice sent after it: a quick change of mind never
  // reaches the room before the choice it replaces. The vote is idempotent: sending the same
  // choice again after a network failure counts once.
  const vote = async (choice: CouncilLiveChoiceV1) => {
    navigator.vibrate?.(18);
    playVoteSoundV1();
    queue.wanted = { choice, tiebreak: asked };
    setPending(choice);
    if (queue.sending) return;
    queue.sending = true;
    const name = firstNameOfV1(seat.card?.name ?? '');
    const { answer, mayCount } = await sendVoteV1(queue, student, classId, studentId);
    // Another student meanwhile (the new screen has it): told only of a vote that surely stayed out.
    if (!answer) {
      if (!mayCount && !asked) onMissed(name);
      return;
    }
    queue.sending = false;
    queue.show?.(null);
    if (answer.state !== 'invalid-request') return apply(answer);
    // Refused (the result shown, or another student meanwhile): the seat as the server has it.
    const last = queue.wanted?.choice ?? null;
    const now = await askSeat();
    if (!asked && missedV1(now, student, last, mayCount)) onMissed(name);
    apply(now);
  };

  if (seat.ballot === 'idle')
    return (
      <footer className="ph-ballot" ref={measureSheetV1}>
        <IdleV1 notice={seat.card?.notice} />
      </footer>
    );
  const given = givenV1(seat);
  // The tie-break asked has no choice of this phone's marked yet.
  const shown = pending ?? (asked ? null : seat.mine);
  return (
    <footer className="ph-ballot" ref={measureSheetV1}>
      {seat.result ? (
        <ResultV1
          result={seat.result}
          outcome={outcomeOf(seat.result, seat.tiebreak)}
          tiebreak={given}
        />
      ) : null}
      {asked || seat.tiebreak === 'wait' ? <TiebreakV1 asked={asked} /> : null}
      {(votes && !revealed) || asked ? (
        <ChoicesV1
          shown={shown}
          pending={pending !== null}
          legend={asked ? 'Seu voto de desempate' : 'Seu voto'}
          onVote={(choice) => void vote(choice)}
        />
      ) : (
        !revealed && <WatchingV1 breaksTie={seat.me.role === 'director'} />
      )}
      {revealed ? null : (
        <ProgressV1
          voted={seat.voted}
          voters={seat.voters}
          note={votes ? noteOfV1(seat, pending) : null}
        />
      )}
    </footer>
  );
}

/** The director's tie-break once given. */
const givenV1 = (seat: CouncilLiveSeatV1) =>
  seat.tiebreak === 'approve' || seat.tiebreak === 'reject' ? seat.tiebreak : null;

/** What the line under the count says to a voter before the result. */
function noteOfV1(seat: CouncilLiveSeatV1, pending: CouncilLiveChoiceV1 | null) {
  if (seat.mine ?? pending) return 'toque no outro para mudar';
  return seat.voters > 0 && seat.voted >= seat.voters - 1 ? 'falta o seu voto' : null;
}

/** Sends the choice the queue holds until the room answers with the last one: that answer while
 * the student is on screen, none once it changed (the new screen has its own queue); and whether the
 * vote may have counted without the phone knowing (an answer lost on the way). */
async function sendVoteV1(
  queue: VoteQueueV1,
  student: string,
  classId: number,
  studentId: number,
): Promise<{ readonly answer: PhoneResultV1 | null; readonly mayCount: boolean }> {
  let mayCount = false;
  // The student checked again after each wait: the queue may hold the next student's choice by then.
  for (let sent = queue.wanted; sent && queue.student === student; sent = queue.wanted) {
    const online = navigator.onLine;
    const result = await voteV1(classId, studentId, sent.choice, sent.tiebreak);
    const lost = result.state === 'offline' || result.state === 'unavailable';
    // Without any network, nothing left the phone; with one, a request without answer may have.
    mayCount ||=
      result.state === 'ready' || result.unsure === true || (lost && (online || navigator.onLine));
    if (queue.student !== student) break;
    if (lost) await new Promise((resolve) => setTimeout(resolve, 1_000));
    else if (queue.wanted === sent) return { answer: result, mayCount };
  }
  return { answer: null, mayCount };
}

/** Whether the room surely lacks this phone's last choice on the student it refused one for: it
 * says so while that student is on screen (no vote, or the one before a change that came too late);
 * once it left, only for a vote that could not have reached it. */
function missedV1(
  now: PhoneResultV1,
  student: string,
  choice: CouncilLiveChoiceV1 | null,
  mayCount: boolean,
) {
  if (now.state !== 'ready') return false;
  const { card, me, mine } = now.seat;
  if (card && `${card.classId}:${card.studentId}` === student) return me.votes && mine !== choice;
  return !mayCount;
}

/** How the notice calls a student: the first name ("ANA LUIZA" → "Ana"). */
function firstNameOfV1(name: string) {
  const first = (name.trim().split(/\s+/u)[0] ?? '').toLocaleLowerCase('pt-BR');
  return first.charAt(0).toLocaleUpperCase('pt-BR') + first.slice(1);
}
