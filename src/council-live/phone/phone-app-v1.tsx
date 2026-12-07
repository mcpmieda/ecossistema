import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Check, Eye, LogOut, ThumbsDown, ThumbsUp, Vote, WifiOff } from 'lucide-react';
import {
  COUNCIL_LIVE_ALPHABET_V1,
  isCouncilLiveCodeV1,
  isCouncilLiveNameV1,
} from '../../../shared/gradebook-contracts/council/council-live-basics-v1';
import type {
  CouncilLiveCardV1,
  CouncilLiveChoiceV1,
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
  | { readonly kind: 'entry' }
  | { readonly kind: 'seat'; readonly seat: CouncilLiveSeatV1 }
  | { readonly kind: 'ended' };
type TallyV1 = NonNullable<CouncilLiveSeatV1['tally']>;

const JOIN_ERRORS: Partial<Record<PhoneResultV1['state'], string>> = {
  'not-found': 'Código não encontrado',
  full: 'A sala está cheia',
  ended: 'Esta reunião já terminou',
};
const CHOICE_LABELS: Record<CouncilLiveChoiceV1, string> = {
  approve: 'Aprovar',
  reject: 'Reprovar',
};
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

  // Offline or no service keeps what is on screen; the live line or the next poll catches up.
  const apply = useCallback((result: PhoneResultV1) => {
    if (result.state === 'ready') setView({ kind: 'seat', seat: result.seat });
    else if (result.state === 'ended') setView({ kind: 'ended' });
    else if (result.state === 'not-authorized') setView({ kind: 'entry' });
  }, []);

  // A reload while in the room goes straight back to it. An old room's cookie (ended) leads to
  // the entry, so the next meeting's QR works. The request leaves with the page (`initial`).
  useEffect(() => {
    void (initial ?? fetchSeatV1()).then((result) =>
      setView(result.state === 'ready' ? { kind: 'seat', seat: result.seat } : { kind: 'entry' }),
    );
  }, [initial]);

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
      seat: (seat) => setView({ kind: 'seat', seat }),
      ended: () => setView({ kind: 'ended' }),
      removed: () => setView({ kind: 'entry' }),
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
  if (view.kind === 'entry') return <EntryV1 onSeat={(seat) => setView({ kind: 'seat', seat })} />;
  const leave = () => {
    void leaveV1();
    setView({ kind: 'entry' });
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
        <SeatV1 seat={view.seat} card={view.seat.card} apply={apply} onLeave={leave} />
      ) : (
        <WaitV1 seat={view.seat} onLeave={leave} />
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

function EntryV1({ onSeat }: { readonly onSeat: (seat: CouncilLiveSeatV1) => void }) {
  const fromLink = location.hash.slice(1).trim().toUpperCase();
  const linked = isCouncilLiveCodeV1(fromLink);
  const [code, setCode] = useState(linked ? fromLink : '');
  const [askCode, setAskCode] = useState(!linked);
  const [name, setName] = useState('');
  const [votes, setVotes] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = isCouncilLiveCodeV1(code) && isCouncilLiveNameV1(name.trim()) && votes !== null;

  const enter = async () => {
    if (!ready || busy) return;
    // Asked inside the tap: browsers grant the wake lock only to a user gesture.
    void keepAwake();
    setBusy(true);
    setError(null);
    const result = await joinV1(code, name.trim(), votes);
    setBusy(false);
    if (result.state === 'ready') return onSeat(result.seat);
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
          <legend className="phone-field__label">Na reunião, você</legend>
          <ChoiceTileV1
            name="participation"
            checked={votes === true}
            onChange={() => setVotes(true)}
            icon={<Vote size={26} aria-hidden="true" />}
            label="Vou votar"
          />
          <ChoiceTileV1
            name="participation"
            checked={votes === false}
            onChange={() => setVotes(false)}
            icon={<Eye size={26} aria-hidden="true" />}
            label="Só vou acompanhar"
          />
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
            <span>{seat.me.votes ? 'Vota' : 'Acompanha'}</span>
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
      <BallotV1 key={`${card.studentId}:${seat.ballot}`} seat={seat} apply={apply} />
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
  return `${words[0]?.[0] ?? ''}${words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''}`;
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

/** The counts as they go (and, closed, the result): both sides of one bar. */
function CountsV1({ tally }: { readonly tally: TallyV1 }) {
  const { approve, reject, voted, voters } = tally;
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
      <p className="phone-counts__progress">
        {voted} de {voters} {voters === 1 ? 'votou' : 'votaram'}
      </p>
    </div>
  );
}

function verdictOf({ approve, reject }: TallyV1) {
  if (approve > reject)
    return { tone: 'approve', text: 'Aprovado', score: `${approve} × ${reject}` };
  if (reject > approve)
    return { tone: 'reject', text: 'Reprovado', score: `${reject} × ${approve}` };
  return { tone: 'tie', text: 'Empate', score: `${approve} × ${reject}` };
}

/** Remounted for each student and each ballot state, so a vote still being sent stops there. */
function BallotV1({
  seat,
  apply,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly apply: (result: PhoneResultV1) => void;
}) {
  const [pending, setPending] = useState<CouncilLiveChoiceV1 | null>(null);
  const attempt = useRef(0);
  useEffect(() => {
    const current = attempt;
    return () => {
      current.current += 1;
    };
  }, []);
  const studentId = seat.card?.studentId ?? 0;
  // The ballot opened: a phone on the table calls its teacher.
  const calls = seat.ballot === 'open' && seat.me.votes && !seat.mine;
  useEffect(() => {
    if (calls) navigator.vibrate?.([40, 70, 40]);
  }, [calls]);

  // The vote is idempotent: sending the same choice again after a network failure counts once.
  const vote = async (choice: CouncilLiveChoiceV1) => {
    navigator.vibrate?.(18);
    const mine = ++attempt.current;
    setPending(choice);
    for (;;) {
      const result = await voteV1(studentId, choice);
      if (attempt.current !== mine) return;
      if (result.state !== 'offline' && result.state !== 'unavailable') {
        setPending(null);
        // Refused (the vote closed meanwhile): the seat as the server has it.
        if (result.state === 'invalid-request') apply(await fetchSeatV1());
        else apply(result);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 2_000));
      if (attempt.current !== mine) return;
    }
  };

  const shown = pending ?? seat.mine;
  const mineLabel = (choice: CouncilLiveChoiceV1) => {
    if (shown !== choice) return '';
    return pending ? 'Enviando…' : 'Seu voto';
  };
  if (seat.ballot === 'idle')
    return (
      <footer className="phone-ballot" data-ballot="idle">
        <p className="phone-ballot__wait">
          Aguardando a votação
          <DotsV1 />
        </p>
      </footer>
    );
  if (seat.ballot === 'closed') {
    const verdict = seat.tally ? verdictOf(seat.tally) : null;
    return (
      <footer className="phone-ballot" data-ballot="closed">
        {verdict ? (
          <output className="phone-verdict" data-tone={verdict.tone}>
            <span className="phone-verdict__text">{verdict.text}</span>
            <span className="phone-verdict__score">{verdict.score}</span>
          </output>
        ) : (
          <p className="phone-ballot__open">Votação encerrada</p>
        )}
        {seat.me.votes && seat.mine ? (
          <p className="phone-ballot__mine">Seu voto: {CHOICE_LABELS[seat.mine]}</p>
        ) : null}
      </footer>
    );
  }
  return (
    <footer className="phone-ballot" data-ballot="open">
      {seat.me.votes ? (
        <fieldset className="phone-vote">
          <legend className="sr-only">Seu voto</legend>
          {(['approve', 'reject'] as const).map((choice) => (
            <label
              key={choice}
              className="phone-vote__option"
              data-choice={choice}
              data-checked={shown === choice || undefined}
              data-other={(shown !== null && shown !== choice) || undefined}
            >
              <input
                type="radio"
                name="vote"
                checked={shown === choice}
                onChange={() => void vote(choice)}
              />
              {choice === 'approve' ? (
                <ThumbsUp size={30} aria-hidden="true" />
              ) : (
                <ThumbsDown size={30} aria-hidden="true" />
              )}
              <span className="phone-vote__label">{CHOICE_LABELS[choice]}</span>
              <span className="phone-vote__mine">{mineLabel(choice)}</span>
            </label>
          ))}
        </fieldset>
      ) : (
        <p className="phone-ballot__open">Votação aberta</p>
      )}
      {seat.tally ? <CountsV1 tally={seat.tally} /> : null}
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
