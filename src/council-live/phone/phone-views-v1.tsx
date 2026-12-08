import { useEffect, useState, type ReactNode } from 'react';
import { Avatar, Button, Card, Chip, ProgressCircle, Spinner } from '@heroui/react';
import {
  Check,
  ChevronRight,
  ClipboardList,
  Clock3,
  Eye,
  Gavel,
  GraduationCap,
  Landmark,
  LogOut,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  CouncilLiveCardV1,
  CouncilLiveChoiceV1,
  CouncilLiveRoleV1,
  CouncilLiveSeatV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import { CREST_V1, RoomV1 } from './phone-room-v1';

/*
 * What the teachers see on their phones (BN-DEC-062), in HeroUI's own look: the room, the student
 * as the coordinator's screen shows it (the card on a pile, as on the Centro), the vote and the
 * Conselho's decision. Motion only where it tells something, and none for whoever asks the system
 * for less.
 */

type VotesV1 = NonNullable<CouncilLiveSeatV1['result']>;
type OutcomeV1 = 'approved' | 'rejected';

const CHOICE_LABELS_V1: Record<CouncilLiveChoiceV1, string> = {
  approve: 'Aprovar',
  reject: 'Reprovar',
};
export const ROLES_V1: readonly {
  readonly role: CouncilLiveRoleV1;
  readonly label: string;
  readonly hint: string;
  readonly Icon: typeof Eye;
}[] = [
  { role: 'teacher', label: 'Sou professor', hint: 'Vota', Icon: GraduationCap },
  { role: 'director', label: 'Sou diretor', hint: 'Vota e desempata', Icon: Gavel },
  { role: 'vice', label: 'Sou vice-diretor', hint: 'Vota', Icon: Landmark },
  { role: 'coordinator', label: 'Sou coordenador', hint: 'Vota', Icon: ClipboardList },
  { role: 'observer', label: 'Vou acompanhar', hint: 'Só assiste', Icon: Eye },
];
const hintOf = (role: CouncilLiveRoleV1) =>
  ROLES_V1.find((item) => item.role === role)?.hint.toLowerCase() ?? 'vota';

function initials(name: string) {
  const [first = '', ...rest] = name.split(/\s+/u).filter(Boolean);
  return `${first.charAt(0)}${(rest.pop() ?? '').charAt(0)}`;
}

/** The decision of a result: the most votes, or the director's tie-break. */
export function outcomeOf(
  result: VotesV1 | null,
  tiebreak: CouncilLiveSeatV1['tiebreak'],
): OutcomeV1 | null {
  if (!result) return null;
  if (result.approve > result.reject) return 'approved';
  if (result.reject > result.approve) return 'rejected';
  if (tiebreak === 'approve') return 'approved';
  if (tiebreak === 'reject') return 'rejected';
  return null;
}

/** The school's seal, the Conselho, who this phone is, and whether the meeting is on. */
function TopV1({
  subtitle,
  ended,
  onLeave,
}: {
  readonly subtitle: string;
  readonly ended?: boolean;
  readonly onLeave?: () => void;
}) {
  return (
    <header className="flex items-center gap-3">
      <Avatar size="sm" className="bg-transparent">
        <Avatar.Image src={CREST_V1} alt="" />
        <Avatar.Fallback>CC</Avatar.Fallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <h1 className="m-0 text-sm leading-5 font-semibold">Conselho de Classe</h1>
        <p className="m-0 text-xs leading-4 text-muted">{subtitle}</p>
      </div>
      {ended ? (
        <Chip variant="soft" size="sm">
          <Chip.Label>Encerrada</Chip.Label>
        </Chip>
      ) : (
        <Chip color="danger" variant="soft" size="sm">
          <span className="ph-live" aria-hidden="true" />
          <Chip.Label>Ao vivo</Chip.Label>
        </Chip>
      )}
      {onLeave ? (
        <Button isIconOnly size="sm" variant="ghost" aria-label="Sair da sala" onPress={onLeave}>
          <LogOut size={16} aria-hidden="true" />
        </Button>
      ) : null}
    </header>
  );
}

/** Always on the page, so a screen reader hears the notice when it appears. */
export function OfflineV1({ offline }: { readonly offline: boolean }) {
  return (
    <output className="ph-offline-region">
      {offline ? (
        <span className="ph-offline">
          <WifiOff size={15} aria-hidden="true" />
          Reconectando
        </span>
      ) : null}
    </output>
  );
}

/** In the room before the first student: the room drawn, who arrives, who this phone is. */
export function WaitV1({
  seat,
  onLeave,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly onLeave: () => void;
}) {
  const [arrival, setArrival] = useState<{ readonly name: string; readonly n: number } | null>(
    null,
  );
  return (
    <main className="ph-lobby">
      <TopV1 subtitle={seat.me.name} onLeave={onLeave} />
      <Card className="ph-lobby__scene">
        <RoomV1
          people={seat.people}
          year={seat.year}
          onArrival={(name) => setArrival((current) => ({ name, n: (current?.n ?? 0) + 1 }))}
        />
        <output className="ph-lobby__arrival">
          {arrival ? (
            <span key={arrival.n} className="ph-lobby__arrival-pop">
              <Chip variant="secondary">
                <Chip.Label>{arrival.name} entrou</Chip.Label>
              </Chip>
            </span>
          ) : null}
        </output>
      </Card>
      <Card className="ph-lobby__status">
        <div className="ph-lobby__waiting">
          <span className="ph-lobby__spinner">
            <Spinner color="accent" />
          </span>
          <Card.Header>
            <Card.Title>Aguardando o primeiro aluno</Card.Title>
            <Card.Description>
              A votação aparece aqui quando a coordenação começar.
            </Card.Description>
          </Card.Header>
        </div>
        <Card.Footer className="ph-lobby__footer">
          <p className="ph-lobby__count">
            <strong key={seat.people.length}>{seat.people.length}</strong> na sala
          </p>
          <Chip color="accent" variant="soft">
            <Chip.Label>Você {hintOf(seat.me.role)}</Chip.Label>
          </Chip>
        </Card.Footer>
      </Card>
    </main>
  );
}

/** Each student this phone saw decided in the meeting, kept only while the page is open. */
export type DecidedV1 = readonly {
  readonly key: string;
  readonly name: string;
  readonly outcome: OutcomeV1;
}[];

export function EndedV1({
  name,
  decided,
  onAgain,
}: {
  readonly name: string | null;
  readonly decided: DecidedV1;
  readonly onAgain: () => void;
}) {
  const approved = decided.filter((item) => item.outcome === 'approved').length;
  const rejected = decided.length - approved;
  return (
    <main className="ph-page flex flex-col gap-5">
      <TopV1 subtitle={name ?? 'Votação pelo celular'} ended />
      <Card className="items-center gap-2 px-5 pt-7 pb-6 text-center">
        <span className="ph-ended__seal" aria-hidden="true">
          <Check size={34} strokeWidth={2.6} />
        </span>
        <Card.Title className="mt-2 text-xl font-semibold">Reunião encerrada</Card.Title>
        <Card.Description>Obrigado pela participação.</Card.Description>
        {decided.length ? (
          <>
            <div className="ph-stats mt-3 w-full">
              {[
                [decided.length, decided.length === 1 ? 'Aluno' : 'Alunos'],
                [approved, approved === 1 ? 'Aprovado' : 'Aprovados'],
                [rejected, rejected === 1 ? 'Reprovado' : 'Reprovados'],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="m-0 text-lg leading-6 font-semibold">{value}</p>
                  <p className="m-0 text-[0.7rem] text-muted">{label}</p>
                </div>
              ))}
            </div>
            <ul className="mt-2 flex w-full list-none flex-col gap-1.5 p-0 text-left">
              {decided.map((item) => (
                <li key={item.key} className="ph-ended__row">
                  <span className="min-w-0 flex-1 text-sm font-medium">{item.name}</span>
                  <Chip
                    size="sm"
                    variant="soft"
                    color={item.outcome === 'approved' ? 'success' : 'danger'}
                  >
                    {item.outcome === 'approved' ? <Check size={12} /> : <X size={12} />}
                    <Chip.Label>
                      {item.outcome === 'approved' ? 'Aprovado' : 'Reprovado'}
                    </Chip.Label>
                  </Chip>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </Card>
      <Button variant="secondary" onPress={onAgain} className="self-center">
        <RotateCcw size={16} aria-hidden="true" />
        Entrar em outra reunião
      </Button>
    </main>
  );
}

/** The teacher's name and the time over the student: a screenshot says who took it. */
export function WatermarkV1({ name }: { readonly name: string }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const text = `${name} · ${time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  return (
    <div className="ph-watermark" aria-hidden="true">
      <div>
        {/* Enough copies to fill the turned box whatever the name's length. */}
        {Array.from(
          { length: Math.min(600, Math.ceil(40_000 / (text.length * 7 + 22))) },
          (_, index) => (
            <span key={index}>{text}</span>
          ),
        )}
      </div>
    </div>
  );
}

/** "92,0%" or "54,5" as a number. */
export function numberOf(text: string | null | undefined) {
  const value = Number.parseFloat((text ?? '').replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}

/** The year's end in the card's colour: the Conselho's decision once there is one. */
function statusOf(card: CouncilLiveCardV1, outcome: OutcomeV1 | null) {
  if (outcome === 'approved')
    return { tone: 'success', text: 'Aprovado pelo Conselho', Icon: Check } as const;
  if (outcome === 'rejected')
    return { tone: 'danger', text: 'Reprovado pelo Conselho', Icon: X } as const;
  if (/REPROV/iu.test(card.situation))
    return { tone: 'danger', text: card.situation, Icon: X } as const;
  if (/APROV/iu.test(card.situation))
    return { tone: 'success', text: card.situation, Icon: Check } as const;
  return { tone: 'warning', text: card.situation, Icon: Clock3 } as const;
}

/**
 * The student as the coordinator's screen shows it: the card on a pile, the photo in the colour of
 * the year's end, the counts, and the marks with the ones below the minimum first. A component
 * opens its trimesters; the attendance opens the year.
 */
export function StudentCardV1({
  card,
  outcome,
  result,
  onSubject,
  onYear,
}: {
  readonly card: CouncilLiveCardV1;
  readonly outcome: OutcomeV1 | null;
  readonly result: VotesV1 | null;
  readonly onSubject: (subject: string) => void;
  readonly onYear: () => void;
}) {
  const status = statusOf(card, outcome);
  const below = card.components.filter((component) => component.below);
  const others = card.components.filter((component) => !component.below);
  const hasYear = Boolean(card.attendance?.days);
  const voters = result ? result.approve + result.reject : 0;
  return (
    <div className="ph-deck">
      <div className="ph-deck__behind" data-side="before" />
      <div className="ph-deck__behind" data-side="after" />
      <article
        className="ph-deck__card"
        data-outcome={outcome ?? undefined}
        data-tone={status.tone}
      >
        <div className="flex items-center gap-3 px-4 pt-4 pb-2.5">
          <Avatar className="ph-deck__photo">
            {card.photo ? <Avatar.Image src={card.photo} alt="" /> : null}
            <Avatar.Fallback>{initials(card.name)}</Avatar.Fallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[0.98rem] leading-5 font-semibold">{card.name}</h2>
            <p className="m-0 mt-1 text-sm text-muted">
              {card.number === null ? card.classLabel : `Nº ${card.number} · ${card.classLabel}`}
            </p>
          </div>
        </div>
        <div className="grid justify-items-start gap-1 px-4 pb-2.5">
          <span className="ph-deck__status">
            <status.Icon size={15} aria-hidden="true" />
            {status.text}
          </span>
          {result && outcome ? (
            <span className="pl-1 text-xs font-medium text-muted">
              {result.approve} a {result.reject} · {voters} {voters === 1 ? 'voto' : 'votos'}
            </span>
          ) : null}
        </div>
        <div className="ph-stats mx-4 mb-3">
          <div>
            <p className="m-0 text-lg leading-6 font-semibold tracking-tight">
              {card.absences ?? '—'}
            </p>
            <p className="m-0 text-[0.7rem] text-muted">Faltas</p>
          </div>
          {hasYear ? (
            <button type="button" className="ph-stats__tap" onClick={onYear}>
              <span className="block text-lg leading-6 font-semibold tracking-tight">
                {card.presence ?? '—'}
              </span>
              <span className="ph-stats__link text-[0.7rem]">
                Frequência
                <ChevronRight size={11} aria-hidden="true" />
              </span>
            </button>
          ) : (
            <div>
              <p className="m-0 text-lg leading-6 font-semibold tracking-tight">
                {card.presence ?? '—'}
              </p>
              <p className="m-0 text-[0.7rem] text-muted">Frequência</p>
            </div>
          )}
          <div>
            <p
              className={`m-0 text-lg leading-6 font-semibold tracking-tight ${below.length ? 'text-danger' : ''}`}
            >
              {below.length}
            </p>
            <p className="m-0 text-[0.7rem] text-muted">Abaixo do mínimo</p>
          </div>
        </div>
        <div className="border-t border-separator px-4 pt-2.5 pb-4">
          {[
            { title: 'Abaixo do mínimo', rows: below, low: true },
            { title: 'Demais notas', rows: others, low: false },
          ]
            .filter((group) => group.rows.length)
            .map((group) => (
              <section key={group.title} className="ph-marks">
                <h3 className={`ph-marks__title ${group.low ? 'text-danger' : 'text-muted'}`}>
                  {group.title}
                  <span>{group.rows.length}</span>
                </h3>
                <div className="ph-marks__grid">
                  {group.rows.map((component) => (
                    <button
                      key={component.subject}
                      type="button"
                      className="ph-marks__row"
                      data-low={group.low || undefined}
                      onClick={() => onSubject(component.subject)}
                    >
                      <span className="ph-marks__name">{component.subject}</span>
                      <b>{component.mark || '—'}</b>
                      <ChevronRight size={13} className="ph-marks__more" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>
            ))}
        </div>
      </article>
    </div>
  );
}

/** How many voted, in a ring. */
export function ProgressV1({
  voted,
  voters,
  note,
}: {
  readonly voted: number;
  readonly voters: number;
  readonly note?: string | null;
}) {
  return (
    <p className="m-0 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-muted">
      <ProgressCircle
        aria-label="Quantos votaram"
        value={voted}
        maxValue={Math.max(voters, 1)}
        size="sm"
      >
        <ProgressCircle.Track>
          <ProgressCircle.TrackCircle />
          <ProgressCircle.FillCircle />
        </ProgressCircle.Track>
      </ProgressCircle>
      <span key={voted} className="ph-bump">
        {voted} de {voters} {voters === 1 ? 'votou' : 'votaram'}
      </span>
      {note ? <span>· {note}</span> : null}
    </p>
  );
}

/** The two choices, big, each with its icon; the one chosen marked, the other faded. Buttons, not
 * radios: arrow keys moving between them must not vote. */
export function ChoicesV1({
  shown,
  pending,
  compact,
  legend,
  onVote,
}: {
  readonly shown: CouncilLiveChoiceV1 | null;
  readonly pending: boolean;
  readonly compact?: boolean;
  readonly legend: string;
  readonly onVote: (choice: CouncilLiveChoiceV1) => void;
}) {
  return (
    <fieldset className="ph-vote" data-compact={compact || undefined}>
      <legend className="sr-only">{legend}</legend>
      {(['approve', 'reject'] as const).map((choice) => {
        const chosen = shown === choice;
        const Thumb = choice === 'approve' ? ThumbsUp : ThumbsDown;
        return (
          <button
            key={choice}
            type="button"
            className="ph-vote__option"
            data-choice={choice}
            data-checked={chosen || undefined}
            data-other={(shown !== null && !chosen) || undefined}
            aria-pressed={chosen}
            onClick={() => onVote(choice)}
          >
            {chosen ? (
              <span className="ph-vote__check" aria-hidden="true">
                {pending ? (
                  <Spinner size="sm" color="current" />
                ) : (
                  <Check size={18} strokeWidth={3} />
                )}
              </span>
            ) : (
              <Thumb size={compact ? 18 : 26} aria-hidden="true" />
            )}
            <span>{CHOICE_LABELS_V1[choice]}</span>
            {chosen && !compact ? (
              <span className="ph-vote__mine">{pending ? 'enviando' : 'seu voto'}</span>
            ) : null}
          </button>
        );
      })}
    </fieldset>
  );
}

/** The Conselho's decision, in its colour, with each side's votes at the card's ends. */
export function ResultV1({
  result,
  outcome,
  tiebreak,
}: {
  readonly result: VotesV1;
  readonly outcome: OutcomeV1 | null;
  readonly tiebreak: CouncilLiveChoiceV1 | null;
}) {
  const voters = result.approve + result.reject;
  let word = 'Empate';
  let tone = '';
  if (outcome === 'approved') [word, tone] = ['Aprovado', 'text-success'];
  if (outcome === 'rejected') [word, tone] = ['Reprovado', 'text-danger'];
  return (
    <Card className="ph-result">
      <div>
        <p className="m-0 text-xs text-muted">
          Decisão do Conselho · {voters} {voters === 1 ? 'voto' : 'votos'}
        </p>
        <p className={`m-0 text-3xl font-semibold tracking-tight ${tone}`}>{word}</p>
        {tiebreak ? (
          <p className="m-0 mt-1 flex items-center gap-1 text-xs text-muted">
            <Gavel size={13} aria-hidden="true" />
            Desempate do diretor: {CHOICE_LABELS_V1[tiebreak]}
          </p>
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-2">
        <Chip color="success" variant="soft" size="lg">
          <ThumbsUp size={14} aria-hidden="true" />
          <Chip.Label>
            {CHOICE_LABELS_V1.approve} {result.approve}
          </Chip.Label>
        </Chip>
        <Chip color="danger" variant="soft" size="lg">
          <ThumbsDown size={14} aria-hidden="true" />
          <Chip.Label>
            {CHOICE_LABELS_V1.reject} {result.reject}
          </Chip.Label>
        </Chip>
      </div>
    </Card>
  );
}

/** Even votes: the director is asked to break the tie; the others wait for it. */
export function TiebreakV1({ asked }: { readonly asked: boolean }) {
  return (
    <p className="ph-tiebreak" data-asked={asked || undefined}>
      <Gavel size={16} aria-hidden="true" />
      {asked ? 'Empate: escolha o desempate' : 'Empate: aguardando o desempate do diretor'}
    </p>
  );
}

/** A student shown without a vote open for them. */
export function IdleV1() {
  return (
    <Card className="items-center py-4 text-center">
      <Card.Title className="text-base font-semibold">Sem votação para este aluno</Card.Title>
      <Card.Description>Aguarde o próximo aluno.</Card.Description>
    </Card>
  );
}

/** Who only follows: the vote goes on without them. */
export function WatchingV1() {
  return (
    <Card className="items-center py-4 text-center">
      <Card.Title className="text-base font-semibold">Você acompanha esta votação</Card.Title>
      <Card.Description>O resultado aparece aqui quando todos votarem.</Card.Description>
    </Card>
  );
}

/** The page of a student: who this phone is on top, the watermark, the card and the vote. */
export function SeatV1({
  seat,
  card,
  status,
  onLeave,
  children,
}: {
  readonly seat: CouncilLiveSeatV1;
  readonly card: CouncilLiveCardV1;
  /** What a screen reader hears of the vote, kept on the page across students. */
  readonly status: string;
  readonly onLeave: () => void;
  readonly children: ReactNode;
}) {
  return (
    <main className="ph-page ph-page--seat">
      <TopV1 subtitle={`${card.classLabel} · ${seat.me.name}`} onLeave={onLeave} />
      <output className="sr-only">{status}</output>
      <WatermarkV1 name={seat.me.name} />
      {children}
    </main>
  );
}
