import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Button,
  Chip,
  Input,
  Label,
  Spinner,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import {
  COUNCIL_LIVE_ALPHABET_V1,
  councilLiveCodeV1,
  councilLiveNameV1,
  type CouncilLiveCardV1,
  type CouncilLiveChoiceV1,
  type CouncilLiveSeatV1,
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

const JOIN_ERRORS: Partial<Record<PhoneResultV1['state'], string>> = {
  'not-found': 'Código não encontrado',
  full: 'A sala está cheia',
  ended: 'Esta reunião já terminou',
};
const CHOICE_LABELS: Record<CouncilLiveChoiceV1, string> = {
  approve: 'Aprovar',
  reject: 'Reprovar',
};

/** The screen stays on during the meeting; a browser that refuses just lets it sleep. */
async function keepAwake() {
  try {
    await navigator.wakeLock?.request('screen');
  } catch {
    // Refused (battery saver, no user gesture): nothing to show.
  }
}

export function PhoneAppV1() {
  const [view, setView] = useState<ViewV1>({ kind: 'loading' });
  const [connected, setConnected] = useState(true);

  // Offline or no service keeps what is on screen; the live line or the next poll catches up.
  const apply = useCallback((result: PhoneResultV1) => {
    if (result.state === 'ready') setView({ kind: 'seat', seat: result.seat });
    else if (result.state === 'ended') setView({ kind: 'ended' });
    else if (result.state === 'not-authorized') setView({ kind: 'entry' });
  }, []);

  // A reload while in the room goes straight back to it. An old room's cookie (ended) leads to
  // the entry, so the next meeting's QR works.
  useEffect(() => {
    void fetchSeatV1().then((result) =>
      setView(result.state === 'ready' ? { kind: 'seat', seat: result.seat } : { kind: 'entry' }),
    );
  }, []);

  const seated = view.kind === 'seat';
  useEffect(() => {
    if (!seated) return;
    const poll = () =>
      fetchSeatV1().then((result) => {
        apply(result);
        return result.state !== 'offline' && result.state !== 'unavailable';
      });
    const refresh = () => void poll();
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
      refresh();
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

  if (view.kind === 'loading')
    return (
      <main className="phone phone--center">
        <Spinner aria-label="Carregando" />
      </main>
    );
  if (view.kind === 'ended' || (view.kind === 'seat' && view.seat.phase === 'ended'))
    return (
      <main className="phone phone--center">
        <p className="phone-message">Reunião encerrada. Obrigado!</p>
      </main>
    );
  if (view.kind === 'entry') return <EntryV1 onSeat={(seat) => setView({ kind: 'seat', seat })} />;
  return (
    <SeatV1
      seat={view.seat}
      connected={connected}
      apply={apply}
      onLeave={() => {
        void leaveV1();
        setView({ kind: 'entry' });
      }}
    />
  );
}

function EntryV1({ onSeat }: { readonly onSeat: (seat: CouncilLiveSeatV1) => void }) {
  const fromLink = councilLiveCodeV1.safeParse(location.hash.slice(1));
  const [code, setCode] = useState(fromLink.success ? fromLink.data : '');
  const [askCode, setAskCode] = useState(!fromLink.success);
  const [name, setName] = useState('');
  const [votes, setVotes] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready =
    councilLiveCodeV1.safeParse(code).success &&
    councilLiveNameV1.safeParse(name).success &&
    votes !== null;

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

  return (
    <main className="phone">
      <form
        className="phone-entry"
        onSubmit={(event) => {
          event.preventDefault();
          void enter();
        }}
      >
        <h1 className="phone-title">Conselho de Classe</h1>
        {askCode && (
          <TextField
            fullWidth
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
              className="phone-input phone-input--code"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
          </TextField>
        )}
        <TextField fullWidth value={name} onChange={setName} maxLength={60}>
          <Label>Seu nome</Label>
          <Input className="phone-input" autoComplete="name" />
        </TextField>
        <ToggleButtonGroup
          aria-label="Participação"
          className="phone-choice"
          fullWidth
          isDetached
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={votes === null ? [] : [votes ? 'vote' : 'watch']}
          onSelectionChange={(keys) => setVotes(keys.has('vote'))}
        >
          <ToggleButton id="vote">Vou votar</ToggleButton>
          <ToggleButton id="watch">Só vou acompanhar</ToggleButton>
        </ToggleButtonGroup>
        {error && (
          <p className="phone-error" role="alert">
            {error}
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          fullWidth
          className="phone-enter"
          isDisabled={!ready}
        >
          {busy ? <Spinner size="sm" color="current" aria-label="Entrando" /> : 'Entrar'}
        </Button>
      </form>
    </main>
  );
}

function SeatV1({
  seat,
  connected,
  apply,
  onLeave,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly connected: boolean;
  readonly apply: (result: PhoneResultV1) => void;
  readonly onLeave: () => void;
}) {
  const waiting = seat.phase === 'lobby' || seat.me.waiting;
  return (
    <main className="phone phone--seat">
      {!connected && (
        <p className="phone-offline" role="status">
          Reconectando…
        </p>
      )}
      <header className="phone-top">
        <span className="phone-top__name">{seat.me.name}</span>
        <Button variant="ghost" size="sm" onPress={onLeave}>
          Sair
        </Button>
      </header>
      {waiting ? (
        <section className="phone-wait">
          <h1 className="phone-message">Você está na sala</h1>
          <p className="phone-wait__name">{seat.me.name}</p>
          {seat.phase === 'running' && <p>Aguardando a coordenação liberar sua entrada</p>}
        </section>
      ) : seat.card ? (
        <>
          <WatermarkV1 name={seat.me.name} />
          <CardV1 card={seat.card} />
          <BallotV1 key={`${seat.card.studentId}:${seat.ballot}`} seat={seat} apply={apply} />
        </>
      ) : (
        <p className="phone-message phone--center">Aguardando o próximo aluno</p>
      )}
    </main>
  );
}

function situationColor(situation: string) {
  if (/REPROV/iu.test(situation)) return 'danger';
  if (/APROV/iu.test(situation)) return 'success';
  return 'default';
}

function initials(name: string) {
  const words = name.split(/\s+/u).filter(Boolean);
  return `${words[0]?.[0] ?? ''}${words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''}`;
}

function CardV1({ card }: { readonly card: CouncilLiveCardV1 }) {
  return (
    <article className="phone-card">
      <div className="phone-card__head">
        {card.photo ? (
          <img className="phone-card__photo" src={card.photo} alt="" />
        ) : (
          <span className="phone-card__photo" aria-hidden="true">
            {initials(card.name)}
          </span>
        )}
        <div>
          <h1 className="phone-card__name">{card.name}</h1>
          <p className="phone-card__class">
            {card.number === null ? card.classLabel : `${card.classLabel} · nº ${card.number}`}
          </p>
        </div>
      </div>
      <Chip color={situationColor(card.situation)} variant="soft" size="lg">
        <Chip.Label>{card.situation}</Chip.Label>
      </Chip>
      <ul className="phone-marks">
        {card.components.map((component) => (
          <li key={component.subject} className={component.below ? 'is-below' : undefined}>
            <span>{component.subject}</span>
            <span className="phone-marks__mark">
              {component.mark}
              {component.below && <span className="sr-only"> (abaixo do mínimo)</span>}
            </span>
          </li>
        ))}
      </ul>
      <dl className="phone-attendance">
        <div>
          <dt>Frequência</dt>
          <dd>{card.presence ?? '—'}</dd>
        </div>
        <div>
          <dt>Faltas</dt>
          <dd>{card.absences ?? '—'}</dd>
        </div>
      </dl>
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

function resultText(result: CouncilLiveSeatV1['result']) {
  if (!result) return 'Votação encerrada';
  const { approve, reject } = result;
  if (approve > reject) return `Aprovado ${approve} × ${reject}`;
  if (reject > approve) return `Reprovado ${reject} × ${approve}`;
  return `Empate ${approve} × ${reject}`;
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

  // The vote is idempotent: sending the same choice again after a network failure counts once.
  const vote = async (choice: CouncilLiveChoiceV1) => {
    navigator.vibrate?.(15);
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
  return (
    <footer className="phone-ballot">
      {seat.ballot === 'idle' && <p>Aguardando abrir a votação</p>}
      {seat.ballot === 'open' && !seat.me.votes && <p>Votação aberta</p>}
      {seat.ballot === 'open' && seat.me.votes && (
        <ToggleButtonGroup
          aria-label="Seu voto"
          className="phone-vote"
          fullWidth
          isDetached
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={shown ? [shown] : []}
          onSelectionChange={(keys) => void vote(keys.has('approve') ? 'approve' : 'reject')}
        >
          {(['approve', 'reject'] as const).map((choice) => (
            <ToggleButton key={choice} id={choice} className={`phone-vote__${choice}`}>
              <span className="phone-vote__label">{CHOICE_LABELS[choice]}</span>
              {shown === choice && (
                <span className="phone-vote__mine">{pending ? 'Enviando…' : 'Seu voto'}</span>
              )}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      {seat.ballot === 'closed' && (
        <>
          <p className="phone-ballot__result">{resultText(seat.result)}</p>
          {seat.me.votes && seat.mine && <p>Seu voto: {CHOICE_LABELS[seat.mine]}</p>}
        </>
      )}
    </footer>
  );
}
