import { useState, type CSSProperties, type ReactNode } from 'react';
import { Avatar, Button, Card, Chip, Modal, ProgressCircle, Spinner } from '@heroui/react';
import {
  Check,
  ChevronRight,
  Clock3,
  Eye,
  Gavel,
  GraduationCap,
  LogOut,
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
import { SchoolCoinV1 } from '../../shared/brand/school-coin-v1';
import { PersonFaceV1, RoomSceneV1 } from './phone-room-v1';

/*
 * What the teachers see on their phones (BN-DEC-062), in HeroUI's own look: the room, the student
 * as the coordinator's screen shows it (the card on a pile, as on the Centro), the vote and the
 * Conselho's decision. Motion only where it tells something, and none for whoever asks the system
 * for less.
 */

type VotesV1 = NonNullable<CouncilLiveSeatV1['result']>;
export type OutcomeV1 = 'approved' | 'rejected';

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
  { role: 'director', label: 'Sou diretor', hint: 'Só desempata', Icon: Gavel },
  { role: 'observer', label: 'Sou visita', hint: 'Só assiste', Icon: Eye },
];
/** What this phone does, as the coordinator's switch says; the director always breaks a tie. */
function doesV1({ role, votes }: CouncilLiveSeatV1['me']) {
  if (role === 'director') return votes ? 'vota e desempata' : 'só desempata';
  return votes ? 'vota' : 'só assiste';
}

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

/** Who this phone is (its figure in the room), the Conselho, and whether the meeting is on. */
function TopV1({
  look,
  subtitle,
  ended,
  onLeave,
}: {
  readonly look: number | null;
  readonly subtitle: ReactNode;
  readonly ended?: boolean;
  readonly onLeave?: () => void;
}) {
  return (
    <header className="flex items-center gap-3">
      {look === null ? null : (
        <span className="ph-me">
          <PersonFaceV1 look={look} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="m-0 text-sm leading-5 font-semibold">Conselho de Classe</h1>
        <p className="m-0 flex min-w-0 overflow-hidden text-xs leading-4 whitespace-pre text-muted">
          {subtitle}
        </p>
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
      {onLeave ? <LeaveV1 onLeave={onLeave} /> : null}
    </header>
  );
}

/** Leaving the room, asked first: a tap by mistake would take the person out, with the vote on the
 * student shown, and the name would have to be typed again. */
function LeaveV1({ onLeave }: { readonly onLeave: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label="Sair da sala"
        onPress={() => setAsking(true)}
      >
        <LogOut size={16} aria-hidden="true" />
      </Button>
      <Modal.Backdrop isOpen={asking} onOpenChange={setAsking}>
        <Modal.Container size="sm" placement="center">
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading className="text-base leading-6 font-semibold">
                Sair da sala?
              </Modal.Heading>
            </Modal.Header>
            <Modal.Footer>
              <Button variant="secondary" onPress={() => setAsking(false)}>
                Ficar
              </Button>
              <Button
                variant="danger"
                onPress={() => {
                  setAsking(false);
                  onLeave();
                }}
              >
                Sair
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}

/** Always on the page, so a screen reader hears the notice when it appears. */
export function OfflineV1({ offline }: { readonly offline: boolean }) {
  return (
    <output>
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
  entering,
  onChair,
  onLeave,
}: {
  readonly seat: CouncilLiveSeatV1;
  /** This phone has just come in: its person walks to the chair. */
  readonly entering: boolean;
  /** Another chair, pressed on the drawing. */
  readonly onChair: (chair: number) => void;
  readonly onLeave: () => void;
}) {
  return (
    <main className="ph-lobby">
      <TopV1
        look={seat.me.look}
        subtitle={<span className="min-w-0 truncate">{seat.me.name}</span>}
        onLeave={onLeave}
      />
      <Card className="ph-lobby__scene">
        <RoomSceneV1 people={seat.people} year={seat.year} entering={entering} onChair={onChair} />
      </Card>
      <Card className="ph-lobby__status">
        <div className="ph-lobby__waiting">
          <SchoolCoinV1 className="ph-lobby__coin" />
          <Card.Header>
            <Card.Title>Aguardando o início da reunião</Card.Title>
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
            <Chip.Label>Você {doesV1(seat.me)}</Chip.Label>
          </Chip>
        </Card.Footer>
      </Card>
    </main>
  );
}

/** Each student this phone saw decided in the meeting, kept only while the page is open. */
export type DecidedV1 = readonly {
  readonly key: string;
  readonly classId: number;
  readonly classLabel: string;
  readonly name: string;
  readonly photo: string | null;
  readonly outcome: OutcomeV1;
}[];

const byTextV1 = (a: string, b: string) => a.localeCompare(b, 'pt-BR', { numeric: true });
/** The approved and the failed, as the Centro's end shows them: each a small photo with the mark of
 * the decision at its corner, and the first name under it (a phone has no hover). */
const ENDED_GROUPS_V1 = [
  { outcome: 'approved', title: 'Aprovados', Mark: Check },
  { outcome: 'rejected', title: 'Reprovados', Mark: X },
] as const;

export function EndedV1({
  me,
  decided,
}: {
  readonly me: CouncilLiveSeatV1['me'] | null;
  readonly decided: DecidedV1;
}) {
  const approved = decided.filter((item) => item.outcome === 'approved').length;
  const rejected = decided.length - approved;
  return (
    <main className="ph-page flex flex-col gap-5">
      <TopV1
        look={me?.look ?? null}
        subtitle={<span className="min-w-0 truncate">{me?.name}</span>}
        ended
      />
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
            <div className="ph-ended__groups">
              {ENDED_GROUPS_V1.map(({ outcome, title, Mark }) => {
                const rows = decided
                  .filter((item) => item.outcome === outcome)
                  .sort((a, b) => byTextV1(a.name, b.name));
                return (
                  <section
                    key={outcome}
                    className="ph-ended__group"
                    data-outcome={outcome}
                    aria-label={title}
                  >
                    <h3>
                      <Mark size={13} strokeWidth={3} aria-hidden="true" />
                      {title}
                      <span>{rows.length}</span>
                    </h3>
                    <ul>
                      {rows.map((item) => (
                        <li key={item.key}>
                          <span className="ph-ended__photo">
                            <Avatar size="sm">
                              {item.photo ? <Avatar.Image src={item.photo} alt="" /> : null}
                              <Avatar.Fallback>{initials(item.name)}</Avatar.Fallback>
                            </Avatar>
                            <Mark strokeWidth={4} aria-hidden="true" />
                          </span>
                          <span className="ph-ended__first" aria-hidden="true">
                            {item.name.split(' ')[0]}
                          </span>
                          <span className="sr-only">{`${item.name}, ${item.classLabel}`}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </>
        ) : null}
      </Card>
    </main>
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

/** A card on the screen's pile: the student on top and, behind it, the cards the Centro's pile has
 * (`card.pile`). */
export type DeckV1 = {
  readonly card: CouncilLiveCardV1;
  readonly outcome: OutcomeV1 | null;
  readonly result: VotesV1 | null;
};
/** Where a layer is in the pile (0 on top), for when it moves. */
const layerV1 = (index: number) => ({ '--i': index }) as CSSProperties;

/** A mark; a dot after it, as in the Desempenho, when some assessment was not done. */
export function PhoneMarkV1({
  mark,
  partial,
  className,
}: {
  readonly mark: string | null | undefined;
  readonly partial: true | undefined;
  readonly className?: string;
}) {
  return (
    <b className={className} data-partial={partial}>
      {mark || '—'}
      {partial ? <span className="sr-only"> (parcial)</span> : null}
    </b>
  );
}

/** One of the counts under the name; with something to open, a button with its arrow. */
function StatV1({
  value,
  label,
  low = false,
  onOpen,
}: {
  readonly value: string | number | null | undefined;
  readonly label: string;
  readonly low?: boolean;
  readonly onOpen?: () => void;
}) {
  const number = (
    <span
      className={`block text-lg leading-6 font-semibold tracking-tight ${low ? 'text-danger' : ''}`}
    >
      {value ?? '—'}
    </span>
  );
  if (!onOpen)
    return (
      <div>
        {number}
        <span className="block text-[0.7rem] text-muted">{label}</span>
      </div>
    );
  return (
    <button type="button" className="ph-stats__tap" onClick={onOpen}>
      {number}
      <span className="ph-stats__link text-[0.7rem]">
        {label}
        <ChevronRight size={11} aria-hidden="true" />
      </span>
    </button>
  );
}

/**
 * The student as the coordinator's screen shows it: the card on a pile (up to four of the class's
 * students fanned out behind, as on the Centro's), the photo in the colour of the year's end, the
 * count below the minimum, the attendance and the disciplinary records, and the marks with the ones
 * below the minimum first. The photo opens big, a component its trimesters, the attendance the year, the
 * records each account. A pile `leaving` (another class came) only moves away.
 */
export function StudentCardV1({
  deck: { card, outcome, result },
  leaving,
  onPhoto,
  onSubject,
  onYear,
  onIncidents,
}: {
  readonly deck: DeckV1;
  readonly leaving?: boolean;
  readonly onPhoto?: () => void;
  readonly onSubject: (subject: string) => void;
  readonly onYear: () => void;
  readonly onIncidents: () => void;
}) {
  const status = statusOf(card, outcome);
  const below = card.components.filter((component) => component.below);
  const others = card.components.filter((component) => !component.below);
  const hasYear = Boolean(card.attendance?.days);
  const incidents = card.incidents;
  const voters = result ? result.approve + result.reject : 0;
  const behind = [
    ...(card.pile?.before ?? []).map((decided, at) => ({ side: 'before', depth: at + 1, decided })),
    ...(card.pile?.after ?? []).map((decided, at) => ({ side: 'after', depth: at + 1, decided })),
  ].sort((one, other) => one.depth - other.depth);
  const photo = (
    <Avatar className="ph-deck__photo">
      {card.photo ? <Avatar.Image src={card.photo} alt="" /> : null}
      <Avatar.Fallback>{initials(card.name)}</Avatar.Fallback>
    </Avatar>
  );
  return (
    <div
      className="ph-deck"
      data-leaving={leaving || undefined}
      aria-hidden={leaving || undefined}
      inert={leaving}
      style={{ '--n': behind.length } as CSSProperties}
    >
      {behind.map(({ side, depth, decided }, index) => (
        <div
          key={`${side}${depth}`}
          className="ph-deck__behind"
          data-side={side}
          data-depth={depth}
          data-outcome={decided ?? undefined}
          style={{ ...layerV1(index + 1), '--d': depth } as CSSProperties}
        />
      ))}
      <article
        className="ph-deck__card"
        data-outcome={outcome ?? undefined}
        data-tone={status.tone}
        style={layerV1(0)}
      >
        <div className="flex items-center gap-3 px-4 pt-4 pb-2.5">
          {card.photo && onPhoto ? (
            <button
              type="button"
              className="ph-deck__photo-tap"
              aria-label="Ampliar foto"
              onClick={onPhoto}
            >
              {photo}
            </button>
          ) : (
            photo
          )}
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[0.98rem] leading-5 font-semibold">{card.name}</h2>
            <p className="m-0 mt-1 text-sm text-muted">
              {card.number === null ? card.classLabel : `Nº ${card.number} · ${card.classLabel}`}
            </p>
          </div>
        </div>
        <div className="grid gap-1 px-4 pb-2.5 text-center">
          <span className="ph-deck__status">
            <status.Icon size={15} aria-hidden="true" />
            {status.text}
          </span>
          {result && outcome ? (
            <span className="text-xs font-medium text-muted">
              {result.approve} a {result.reject} · {voters} {voters === 1 ? 'voto' : 'votos'}
            </span>
          ) : null}
        </div>
        <div className="ph-stats mx-4 mb-3">
          <StatV1 value={below.length} label="Abaixo do mínimo" low={below.length > 0} />
          <StatV1 value={card.presence} label="Frequência" onOpen={hasYear ? onYear : undefined} />
          <StatV1
            value={incidents?.length}
            label="Ocorrências"
            low={Boolean(incidents?.length)}
            onOpen={incidents?.length ? onIncidents : undefined}
          />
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
                      <PhoneMarkV1 mark={component.mark} partial={component.partial} />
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
    <div className="m-0 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-muted">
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
    </div>
  );
}

/** The two choices, big, each with its icon; the one chosen marked, the other faded. Buttons, not
 * radios: arrow keys moving between them must not vote. */
export function ChoicesV1({
  shown,
  pending,
  legend,
  onVote,
}: {
  readonly shown: CouncilLiveChoiceV1 | null;
  readonly pending: boolean;
  readonly legend: string;
  readonly onVote: (choice: CouncilLiveChoiceV1) => void;
}) {
  return (
    <fieldset className="ph-vote">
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
              <Thumb size={26} aria-hidden="true" />
            )}
            <span>{CHOICE_LABELS_V1[choice]}</span>
            {chosen ? (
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

/** A student shown without a vote open for them: only for information, with why, or not voted on
 * now. */
export function IdleV1({ notice }: { readonly notice: string | undefined }) {
  return (
    <Card className="items-center py-4 text-center">
      <Card.Title className="text-base font-semibold">
        {notice ? 'Para conhecimento' : 'Sem votação para este aluno'}
      </Card.Title>
      <Card.Description>{notice ?? 'Aguarde o próximo aluno.'}</Card.Description>
    </Card>
  );
}

/** Who only follows: the vote goes on without them. */
export function WatchingV1({ breaksTie }: { readonly breaksTie: boolean }) {
  return (
    <Card className="items-center py-4 text-center">
      <Card.Title className="text-base font-semibold">Você acompanha esta votação</Card.Title>
      <Card.Description>
        {breaksTie
          ? 'Se der empate, o desempate aparece aqui.'
          : 'A coordenação mostra o resultado.'}
      </Card.Description>
    </Card>
  );
}

/** The page of a student: who this phone is on top, the card and the vote. */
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
      <TopV1
        look={seat.me.look}
        subtitle={
          <>
            <span className="min-w-0 truncate">{card.classLabel}</span>
            {/* The name gives way only after the class (whitespace-pre keeps the space). */}
            <span className="min-w-0 shrink-[0.2] overflow-hidden text-ellipsis">
              {' '}
              · {seat.me.name}
            </span>
          </>
        }
        onLeave={onLeave}
      />
      <output className="sr-only">{status}</output>
      {children}
    </main>
  );
}

/** The student's photo, big; the X, a tap outside or Esc closes it. */
export function PhotoV1({
  card,
  open,
  onClose,
}: {
  readonly card: CouncilLiveCardV1;
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  return (
    <Modal.Backdrop
      isOpen={open && card.photo !== null}
      onOpenChange={(next) => !next && onClose()}
    >
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog className="ph-photo">
          <Modal.CloseTrigger className="ph-close" aria-label="Fechar" />
          <Modal.Header className="pr-12">
            <Modal.Heading className="text-base leading-6 font-semibold">{card.name}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            {card.photo ? (
              <img
                src={card.photo}
                alt=""
                className="ph-photo__image"
                // At most twice its own size: a small photo blown up further only blurs.
                onLoad={(event) => {
                  const image = event.currentTarget;
                  image.style.maxWidth = `${image.naturalWidth * 2}px`;
                }}
              />
            ) : null}
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
