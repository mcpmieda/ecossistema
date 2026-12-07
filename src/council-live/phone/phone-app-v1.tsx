import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  Check,
  Eye,
  Gavel,
  GraduationCap,
  LogOut,
  ThumbsDown,
  ThumbsUp,
  WifiOff,
} from 'lucide-react';
import {
  COUNCIL_LIVE_ALPHABET_V1,
  isCouncilLiveCodeV1,
  isCouncilLiveNameV1,
} from '../../../shared/gradebook-contracts/council/council-live-basics-v1';
import type {
  CouncilLiveCardV1,
  CouncilLiveChoiceV1,
  CouncilLiveRoleV1,
  CouncilLiveSeatV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import {
  connectSeatV1,
  fetchSeatV1,
  joinV1,
  leaveV1,
  voteV1,
  type PhoneResultV1,
} from './phone-api-v1';

type ViewV1 =
  | { readonly kind: 'loading' }
  /** `code` the room just left; `leaveFirst`, a seat in another room still to leave. */
  | { readonly kind: 'entry'; readonly code?: string; readonly leaveFirst?: boolean }
  | { readonly kind: 'seat'; readonly seat: CouncilLiveSeatV1 }
  | { readonly kind: 'ended' };
type ResultV1 = NonNullable<CouncilLiveSeatV1['result']>;

const JOIN_ERRORS: Partial<Record<PhoneResultV1['state'], string>> = {
  'not-found': 'Código não encontrado',
  full: 'A sala está cheia',
  ended: 'Esta reunião já terminou',
};
const CHOICE_LABELS: Record<CouncilLiveChoiceV1, string> = {
  approve: 'Aprovar',
  reject: 'Reprovar',
};
const ROLES_V1: readonly {
  readonly role: CouncilLiveRoleV1;
  readonly label: string;
  readonly short: string;
  readonly Icon: typeof Eye;
}[] = [
  { role: 'teacher', label: 'Sou professor', short: 'Professor', Icon: GraduationCap },
  { role: 'director', label: 'Sou diretor', short: 'Diretor', Icon: Gavel },
  { role: 'observer', label: 'Vou acompanhar', short: 'Acompanha', Icon: Eye },
];
const roleLabel = (role: CouncilLiveRoleV1) => ROLES_V1.find((item) => item.role === role)!.short;

/** The name and role typed last time on this phone, so the next meeting asks only for a tap. */
const ME_KEY_V1 = 'council-live-me';
function rememberedV1(): { name: string; role: CouncilLiveRoleV1 | null } {
  try {
    const kept = JSON.parse(localStorage.getItem(ME_KEY_V1) ?? 'null') as {
      name?: unknown;
      role?: unknown;
    } | null;
    const role = ROLES_V1.find((item) => item.role === kept?.role)?.role ?? null;
    return { name: typeof kept?.name === 'string' ? kept.name.slice(0, 60) : '', role };
  } catch {
    return { name: '', role: null };
  }
}
function rememberV1(name: string, role: CouncilLiveRoleV1) {
  try {
    localStorage.setItem(ME_KEY_V1, JSON.stringify({ name, role }));
  } catch {
    // Private mode or full: the next meeting asks again.
  }
}

/** The room's code in the QR's link (`#ABC234`), if any. */
function linkedCodeV1() {
  const code = location.hash.slice(1).trim().toUpperCase();
  return isCouncilLiveCodeV1(code) ? code : null;
}

/** The entrance of each piece, one after the other. */
const order = (index: number) => ({ '--i': index }) as CSSProperties;

/** The screen stays on during the meeting; a browser that refuses just lets it sleep. */
async function keepAwake() {
  try {
    await navigator.wakeLock?.request('screen');
  } catch {
    // Refused (battery saver, no user gesture): nothing to show.
  }
}

export function PhoneAppV1({ initial }: { readonly initial?: Promise<PhoneResultV1> }) {
  const [view, setView] = useState<ViewV1>({ kind: 'loading' });
  const [connected, setConnected] = useState(true);

  /** What the room says reaches the screen only while in the room: an answer still on its way
   * after leaving (or after the end) never brings the room back, and a seat older than the one
   * on screen (overtaken by a later broadcast) is dropped. Offline or no service keeps what is on
   * screen; the live line or the next poll catches up. */
  const apply = useCallback((result: PhoneResultV1) => {
    setView((current) => {
      if (current.kind !== 'seat') return current;
      if (result.state === 'ready')
        return current.seat.code === result.seat.code &&
          current.seat.revision > result.seat.revision
          ? current
          : { kind: 'seat', seat: result.seat };
      if (result.state === 'ended' || result.state === 'not-found') return { kind: 'ended' };
      if (result.state === 'not-authorized') return { kind: 'entry' };
      return current;
    });
  }, []);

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
      else if (!linked || linked === result.seat.code) setView({ kind: 'seat', seat: result.seat });
      else setView({ kind: 'entry', leaveFirst: true });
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
    const poll = () =>
      fetchSeatV1().then((result) => {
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
  }, [seated, apply]);

  if (view.kind === 'loading') return <SplashV1 />;
  if (view.kind === 'ended' || (view.kind === 'seat' && view.seat.phase === 'ended'))
    return <EndedV1 />;
  if (view.kind === 'entry')
    return (
      <EntryV1
        code={view.code}
        leaveFirst={view.leaveFirst ?? false}
        onSeat={(seat) => setView({ kind: 'seat', seat })}
      />
    );
  // The entry shows once out: the seat's cookie, cleared on the way back, never wipes a new one.
  const code = view.seat.code;
  const leave = async () => {
    setView({ kind: 'loading' });
    await leaveV1();
    setView({ kind: 'entry', code });
  };
  return (
    <>
      {connected ? null : (
        <output className="phone-offline">
          <WifiOff size={15} aria-hidden="true" />
          Reconectando…
        </output>
      )}
      {view.seat.phase === 'running' && view.seat.card ? (
        <SeatV1 seat={view.seat} card={view.seat.card} apply={apply} onLeave={() => void leave()} />
      ) : (
        <WaitV1 seat={view.seat} onLeave={() => void leave()} />
      )}
    </>
  );
}

/** The school's crest and the title over a moving blue: the page's face at every step. */
function HeroV1({ children, small }: { readonly children?: ReactNode; readonly small?: boolean }) {
  return (
    <header className="phone-hero" data-small={small || undefined}>
      <span className="phone-hero__glow" aria-hidden="true" />
      <img className="phone-hero__crest" src="/icon-192.png" alt="" width="96" height="96" />
      <h1 className="phone-hero__title">Conselho de Classe</h1>
      {children}
    </header>
  );
}

/** What the page shows before it knows whether this phone is already in a room: the same as the
 * HTML paints before the script arrives, so nothing jumps. */
function SplashV1() {
  return (
    <main className="phone phone--hero" aria-busy="true">
      <HeroV1 />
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
  const [askCode, setAskCode] = useState(() => (linkedCodeV1() ?? left) === undefined);
  const stale = useRef(leaveFirst);
  const [kept] = useState(rememberedV1);
  const [name, setName] = useState(kept.name);
  const [role, setRole] = useState(kept.role);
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
      await leaveV1();
      stale.current = false;
    }
    const result = await joinV1(code, name.trim(), role);
    setBusy(false);
    if (result.state === 'ready') {
      // As the room took them.
      rememberV1(result.seat.me.name, result.seat.me.role);
      return onSeat(result.seat);
    }
    if (result.state === 'not-found') setAskCode(true);
    setError(JOIN_ERRORS[result.state] ?? 'Sem conexão. Tente de novo.');
  };

  let step = 0;
  return (
    <main className="phone phone--hero">
      <HeroV1 small />
      <form
        className="phone-sheet phone-entry"
        onSubmit={(event) => {
          event.preventDefault();
          void enter();
        }}
      >
        {askCode ? (
          <label className="phone-field phone-rise" style={order(step++)}>
            <span className="phone-field__label">Código da reunião</span>
            <input
              className="phone-input phone-input--code"
              value={code}
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              onChange={(event) =>
                setCode(
                  [...event.target.value.toUpperCase()]
                    .filter((char) => COUNCIL_LIVE_ALPHABET_V1.includes(char))
                    .join('')
                    .slice(0, 6),
                )
              }
            />
          </label>
        ) : null}
        <label className="phone-field phone-rise" style={order(step++)}>
          <span className="phone-field__label">Seu nome</span>
          <input
            className="phone-input"
            value={name}
            maxLength={60}
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <fieldset className="phone-choice phone-rise" style={order(step++)}>
          <legend className="sr-only">Na reunião, você</legend>
          {ROLES_V1.map(({ role: each, label, Icon }) => (
            <ChoiceTileV1
              key={each}
              name="role"
              checked={role === each}
              onChange={() => setRole(each)}
              icon={<Icon size={26} aria-hidden="true" />}
              label={label}
            />
          ))}
        </fieldset>
        {error ? (
          <p className="phone-error" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="phone-enter phone-rise"
          style={order(step)}
          disabled={!ready}
          aria-busy={busy || undefined}
        >
          {busy ? <span className="phone-spinner" aria-label="Entrando" /> : 'Entrar'}
        </button>
      </form>
    </main>
  );
}

function ChoiceTileV1({
  name,
  checked,
  onChange,
  icon,
  label,
}: {
  readonly name: string;
  readonly checked: boolean;
  readonly onChange: () => void;
  readonly icon: ReactNode;
  readonly label: string;
}) {
  return (
    <label className="phone-tile" data-checked={checked || undefined}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <span className="phone-tile__icon">{icon}</span>
      <span className="phone-tile__label">{label}</span>
      <span className="phone-tile__mark" aria-hidden="true">
        <Check size={16} strokeWidth={3} />
      </span>
    </label>
  );
}

/** A check drawn in a circle. */
function CheckDrawnV1() {
  return (
    <svg className="phone-drawn" viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="26" r="24" />
      <path d="M15 27l7 7 15-16" />
    </svg>
  );
}

function DotsV1() {
  return (
    <span className="phone-dots" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

/** In the room, before the meeting starts or between students. */
function WaitV1({
  seat,
  onLeave,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly onLeave: () => void;
}) {
  const lobby = seat.phase === 'lobby';
  return (
    <main className="phone phone--hero phone--wait">
      <HeroV1>
        <div className="phone-wait">
          {lobby ? <CheckDrawnV1 /> : null}
          <p className="phone-wait__title">
            {lobby ? 'Você está na sala' : 'Aguardando o próximo aluno'}
          </p>
          <p className="phone-wait__name">
            {seat.me.name}
            <span>{roleLabel(seat.me.role)}</span>
          </p>
          {lobby ? (
            <p className="phone-wait__status">
              Aguardando o início
              <DotsV1 />
            </p>
          ) : (
            <DotsV1 />
          )}
        </div>
      </HeroV1>
      <button type="button" className="phone-leave phone-leave--hero" onClick={onLeave}>
        <LogOut size={16} aria-hidden="true" />
        Sair
      </button>
    </main>
  );
}

function SeatV1({
  seat,
  card,
  apply,
  onLeave,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly card: CouncilLiveCardV1;
  readonly apply: (result: PhoneResultV1) => void;
  readonly onLeave: () => void;
}) {
  // Another student starts at the top, wherever the page was left.
  const student = `${card.classId}:${card.studentId}`;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [student]);
  return (
    <main className="phone phone--seat">
      <header className="phone-bar">
        <img src="/icon-192.png" alt="" width="28" height="28" />
        <span className="phone-bar__name">{seat.me.name}</span>
        <button type="button" className="phone-leave" onClick={onLeave}>
          <LogOut size={16} aria-hidden="true" />
          Sair
        </button>
      </header>
      <WatermarkV1 name={seat.me.name} />
      {/* Remounted for each student: the new card comes in. */}
      <CardV1 key={`${card.classId}:${card.studentId}`} card={card} />
      <BallotV1
        key={`${card.classId}:${card.studentId}:${seat.ballot}:${seat.tiebreak === 'ask'}`}
        seat={seat}
        apply={apply}
      />
    </main>
  );
}

function situationTone(situation: string) {
  if (/REPROV/iu.test(situation)) return 'reject';
  if (/APROV/iu.test(situation)) return 'approve';
  return 'pending';
}

function initials(name: string) {
  const words = name.split(/\s+/u).filter(Boolean);
  return `${words[0]?.[0] ?? ''}${words.length > 1 ? (words.slice(-1)[0]?.[0] ?? '') : ''}`;
}

/** "92,0%" as a number, for the bar. */
function percentOf(text: string | null) {
  const value = Number.parseFloat((text ?? '').replace(',', '.'));
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : null;
}

function CardV1({ card }: { readonly card: CouncilLiveCardV1 }) {
  const presence = percentOf(card.presence);
  const tone = situationTone(card.situation);
  return (
    <article className="phone-card" data-tone={tone}>
      <div className="phone-card__head">
        {card.photo ? (
          <img className="phone-card__photo" src={card.photo} alt="" />
        ) : (
          <span className="phone-card__photo" aria-hidden="true">
            {initials(card.name)}
          </span>
        )}
        <div className="phone-card__who">
          <h2 className="phone-card__name">{card.name}</h2>
          <p className="phone-card__class">
            {card.number === null ? card.classLabel : `${card.classLabel} · nº ${card.number}`}
          </p>
          <span className="phone-card__situation">{card.situation}</span>
        </div>
      </div>
      <ul className="phone-marks" aria-label="Notas">
        {card.components.map((component, index) => (
          <li
            key={component.subject}
            className={component.below ? 'is-below' : undefined}
            style={order(index)}
          >
            <span className="phone-marks__subject">{component.subject}</span>
            <span className="phone-marks__mark">
              {component.mark}
              {component.below ? <span className="sr-only"> (abaixo do mínimo)</span> : null}
            </span>
          </li>
        ))}
      </ul>
      <div className="phone-presence" data-low={(presence !== null && presence < 75) || undefined}>
        <p>
          <span>Frequência</span>
          <strong>{card.presence ?? '—'}</strong>
        </p>
        {presence === null ? null : (
          <span className="phone-presence__track" aria-hidden="true">
            <span style={{ width: `${presence}%` }} />
          </span>
        )}
        <p>
          <span>Faltas</span>
          <strong>{card.absences ?? '—'}</strong>
        </p>
      </div>
    </article>
  );
}

/** The teacher's name and the time over the student: a screenshot says who took it. */
function WatermarkV1({ name }: { readonly name: string }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const text = `${name} · ${time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  return (
    <div className="phone-watermark" aria-hidden="true">
      <div>
        {Array.from({ length: 60 }, (_, index) => (
          <span key={index}>{text}</span>
        ))}
      </div>
    </div>
  );
}

/** The counts once everyone sees them: both sides of one bar. */
function CountsV1({ result }: { readonly result: ResultV1 }) {
  const { approve, reject } = result;
  return (
    <div className="phone-counts">
      <p className="phone-counts__numbers">
        <span data-choice="approve">
          Aprovar <strong key={approve}>{approve}</strong>
        </span>
        <span data-choice="reject">
          <strong key={reject}>{reject}</strong> Reprovar
        </span>
      </p>
      <span className="phone-counts__bar" aria-hidden="true">
        <span data-choice="approve" style={{ flexGrow: approve }} />
        <span data-choice="reject" style={{ flexGrow: reject }} />
      </span>
    </div>
  );
}

function verdictOf({ approve, reject }: ResultV1) {
  if (approve > reject)
    return { tone: 'approve', text: 'Aprovado', score: `${approve} × ${reject}` };
  if (reject > approve)
    return { tone: 'reject', text: 'Reprovado', score: `${reject} × ${approve}` };
  return { tone: 'tie', text: 'Empate', score: `${approve} × ${reject}` };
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

/**
 * Remounted for each student, each ballot state and the tie-break asked, so a vote still being
 * sent stops there. Each phone sees how many voted, and the counts only once everyone did: nobody
 * votes following the others. Even votes ask the director for the tie-break.
 */
function BallotV1({
  seat,
  apply,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly apply: (result: PhoneResultV1) => void;
}) {
  const [pending, setPending] = useState<CouncilLiveChoiceV1 | null>(null);
  /** The choice to send; `sending` while one is on its way. */
  const wanted = useRef<CouncilLiveChoiceV1 | null>(null);
  const sending = useRef(false);
  const gone = useRef(false);
  useEffect(
    () => () => {
      gone.current = true;
    },
    [],
  );
  const studentId = seat.card?.studentId ?? 0;
  const classId = seat.card?.classId ?? 0;
  const votes = seat.me.role !== 'observer';
  const asked = seat.tiebreak === 'ask';
  // The vote opened, or the tie-break is asked: a phone on the table calls its owner.
  const calls = seat.ballot === 'open' && ((votes && !seat.mine) || asked);
  useEffect(() => {
    if (calls) navigator.vibrate?.([40, 70, 40]);
  }, [calls]);

  // One vote on its way at a time, the last choice sent after it: a quick change of mind never
  // reaches the room before the choice it replaces. The vote is idempotent: sending the same
  // choice again after a network failure counts once.
  const vote = async (choice: CouncilLiveChoiceV1) => {
    navigator.vibrate?.(18);
    wanted.current = choice;
    setPending(choice);
    if (sending.current) return;
    sending.current = true;
    for (;;) {
      const sent: CouncilLiveChoiceV1 = wanted.current ?? choice;
      const result = await voteV1(classId, studentId, sent, asked);
      if (gone.current) return;
      if (result.state === 'offline' || result.state === 'unavailable') {
        await new Promise((resolve) => setTimeout(resolve, 1_000));
        if (gone.current) return;
        continue;
      }
      if (wanted.current !== sent) continue;
      sending.current = false;
      setPending(null);
      // Refused (another student meanwhile): the seat as the server has it.
      if (result.state === 'invalid-request') apply(await fetchSeatV1());
      else apply(result);
      return;
    }
  };

  if (seat.ballot === 'idle')
    return (
      <footer className="phone-ballot" ref={measureSheetV1}>
        <p className="phone-ballot__wait">
          Aguardando a votação
          <DotsV1 />
        </p>
      </footer>
    );
  const shown = pending ?? (asked ? null : seat.mine);
  const mineLabel = (choice: CouncilLiveChoiceV1) => {
    if (shown !== choice) return '';
    return pending ? 'Enviando…' : 'Seu voto';
  };
  const verdict = seat.result ? verdictOf(seat.result) : null;
  return (
    <footer className="phone-ballot" ref={measureSheetV1}>
      {verdict ? (
        <output className="phone-verdict" data-tone={verdict.tone}>
          <span className="phone-verdict__text">{verdict.text}</span>
          <span className="phone-verdict__score">{verdict.score}</span>
        </output>
      ) : null}
      {asked ? <p className="phone-ballot__open">Seu voto de desempate</p> : null}
      {seat.tiebreak === 'wait' ? (
        <p className="phone-ballot__wait">
          Aguardando o desempate do diretor
          <DotsV1 />
        </p>
      ) : null}
      {seat.tiebreak === 'approve' || seat.tiebreak === 'reject' ? (
        <p className="phone-ballot__mine">Desempate do diretor: {CHOICE_LABELS[seat.tiebreak]}</p>
      ) : null}
      {votes ? (
        <fieldset className="phone-vote" data-compact={(verdict !== null && !asked) || undefined}>
          <legend className="sr-only">{asked ? 'Seu voto de desempate' : 'Seu voto'}</legend>
          {/* Buttons, not radios: arrow keys moving between them must not vote. */}
          {(['approve', 'reject'] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              className="phone-vote__option"
              data-choice={choice}
              data-checked={shown === choice || undefined}
              data-other={(shown !== null && shown !== choice) || undefined}
              aria-pressed={shown === choice}
              onClick={() => void vote(choice)}
            >
              {choice === 'approve' ? (
                <ThumbsUp size={30} aria-hidden="true" />
              ) : (
                <ThumbsDown size={30} aria-hidden="true" />
              )}
              <span className="phone-vote__label">{CHOICE_LABELS[choice]}</span>
              <span className="phone-vote__mine">{mineLabel(choice)}</span>
            </button>
          ))}
        </fieldset>
      ) : null}
      {seat.result ? <CountsV1 result={seat.result} /> : null}
      <p className="phone-counts__progress">
        {seat.voted} de {seat.voters} {seat.voters === 1 ? 'votou' : 'votaram'}
      </p>
    </footer>
  );
}

function EndedV1() {
  return (
    <main className="phone phone--hero phone--wait">
      <HeroV1>
        <div className="phone-wait">
          <CheckDrawnV1 />
          <p className="phone-wait__title">Reunião encerrada</p>
          <p className="phone-wait__status">Obrigado!</p>
        </div>
      </HeroV1>
    </main>
  );
}
