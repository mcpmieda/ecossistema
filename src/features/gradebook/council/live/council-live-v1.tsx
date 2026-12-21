import './council-live-v1.css';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertDialog,
  Button,
  Card,
  Chip,
  Input,
  Label,
  Popover,
  ProgressCircle,
  Switch,
  TextField,
} from '@heroui/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Hand,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  QrCode,
  RotateCcw,
  TriangleAlert,
  Users,
  X,
} from 'lucide-react';
import {
  councilLiveFirstNameV1,
  councilLiveSameNameV1,
  type CouncilLiveParticipantV1,
  type CouncilLiveRoleV1,
  type CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import { COUNCIL_RESET_SCHOOL_PHRASE_V3 } from '../../../../../shared/gradebook-contracts/council/relational-council-v3';
import { qrPathV1, roomLinkV1 } from './council-live-client-v1';
import type { CouncilLiveV1 } from './use-council-live-v1';
import { PersonFaceV1, RoomSceneV1 } from '../../../../council-live/phone/phone-room-v1';
import { outcomeOf } from '../../../../council-live/phone/phone-views-v1';
import { useTraceBoxV1 } from '../../shared/reading-trace-v1';

/** The page, or the whole screen for the projector. */
function useFullscreenV1() {
  const [on, setOn] = useState(() => Boolean(document.fullscreenElement));
  useEffect(() => {
    const update = () => setOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else enterFullscreenV1();
  };
  return [on, toggle] as const;
}
/** Only inside a press: the browser asks for the person's gesture. */
function enterFullscreenV1() {
  void document
    .querySelector('.council-page')
    ?.requestFullscreen?.()
    ?.catch(() => undefined);
}
/** Where the cover goes: the full screen, or over the page where there is none (iPad Safari). */
function coverHostV1(full: boolean) {
  if (full) return document.fullscreenElement;
  return document.fullscreenEnabled ? null : document.body;
}

function FullscreenToggleV1({ full, onToggle }: Readonly<{ full: boolean; onToggle: () => void }>) {
  if (!document.fullscreenEnabled) return null;
  return (
    <Button
      isIconOnly
      size="sm"
      variant="ghost"
      className="council-meeting__full"
      aria-label={full ? 'Sair da tela cheia' : 'Tela cheia'}
      onPress={onToggle}
    >
      {full ? (
        <Minimize2 size={16} aria-hidden="true" />
      ) : (
        <Maximize2 size={16} aria-hidden="true" />
      )}
    </Button>
  );
}

const ROLE_LABELS_V1: Record<CouncilLiveRoleV1, string> = {
  teacher: 'Professor',
  director: 'Diretor',
  observer: 'Visita',
};
/** Whether a person votes, in words; who is no teacher is said first. */
function voteSaidV1({ role, votes }: CouncilLiveParticipantV1) {
  if (role === 'teacher') return votes ? 'Vota' : 'Não vota';
  return votes ? `${ROLE_LABELS_V1[role]} · vota` : ROLE_LABELS_V1[role];
}

/** The room could not be opened, or did not answer a command. */
function RoomFailureV1({ live }: Readonly<{ live: CouncilLiveV1 }>) {
  if (!live.failure) return null;
  return (
    <p className="council-live-failure" role="alert">
      {live.room
        ? 'A sala não respondeu. Tente de novo.'
        : 'A votação pelo celular está indisponível agora.'}
    </p>
  );
}

/** The people whose name someone else in the room has too (the director and someone else: nobody
 * else enters twice, see `joinRoomV1`), accents, case and spaces aside (BN-DEC-118). */
export function repeatedPeopleV1(
  participants: readonly CouncilLiveParticipantV1[],
): ReadonlySet<string> {
  const named = participants.map((person) => ({
    id: person.id,
    name: councilLiveSameNameV1(person.name),
  }));
  const count = new Map<string, number>();
  for (const { name } of named) count.set(name, (count.get(name) ?? 0) + 1);
  return new Set(named.filter(({ name }) => (count.get(name) ?? 0) > 1).map(({ id }) => id));
}

/** One person of the room: present or not, who they are, whether they vote (the coordinator's
 * choice, over the profile chosen on the phone), and the way out. `says`: the vote in words, where
 * no heading names the switches; `repeated`: someone else has the same name. */
function PersonV1({
  person,
  live,
  says = false,
  repeated = false,
}: Readonly<{
  person: CouncilLiveParticipantV1;
  live: CouncilLiveV1;
  says?: boolean;
  repeated?: boolean;
}>) {
  return (
    <li
      className="council-live-person"
      data-online={person.online || undefined}
      data-repeated={repeated || undefined}
    >
      <span className="council-live-person__dot" aria-hidden="true" />
      <span className="council-live-person__name">
        {person.name}
        {repeated ? <TriangleAlert size={13} aria-hidden="true" /> : null}
        <span className="sr-only">
          {person.online ? ', conectado' : ', sem conexão'}
          {repeated ? ', nome repetido' : ''}
        </span>
      </span>
      <span className="council-live-person__role">
        {says ? voteSaidV1(person) : ROLE_LABELS_V1[person.role]}
      </span>
      <Switch
        size="sm"
        className="council-live-person__votes"
        aria-label={`${person.name} vota`}
        isSelected={person.votes}
        onChange={(votes) =>
          void live.send({ operation: 'voter', participantId: person.id, votes })
        }
      >
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch.Content>
      </Switch>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label={`Tirar ${person.name} da sala`}
        isDisabled={live.busy}
        onPress={() => void live.send({ operation: 'remove', participantId: person.id })}
      >
        <X size={15} aria-hidden="true" />
      </Button>
    </li>
  );
}

/** Who is in the room. */
function PeopleV1({ room, live }: Readonly<{ room: CouncilLiveRoomV1; live: CouncilLiveV1 }>) {
  const people = room.participants;
  const repeated = repeatedPeopleV1(people);
  if (!people.length) return <p className="council-live-people__empty">Ninguém entrou ainda</p>;
  return (
    <div className="council-live-people">
      <p className="council-live-people__caption">
        <span>{people.length} na sala</span>
        <span aria-hidden="true">Vota</span>
      </p>
      <ul aria-label="Pessoas na sala">
        {people.map((person) => (
          <PersonV1
            key={person.id}
            person={person}
            live={live}
            repeated={repeated.has(person.id)}
          />
        ))}
      </ul>
    </div>
  );
}

/** Who came in, written on the wall of the room drawn, each with whether they vote. */
function WallV1({
  people,
  live,
}: Readonly<{ people: CouncilLiveRoomV1['participants']; live: CouncilLiveV1 }>) {
  const repeated = repeatedPeopleV1(people);
  return (
    <div className="council-live-wall">
      <p>{people.length ? `${people.length} na sala` : 'Ninguém entrou ainda'}</p>
      <ul aria-label="Pessoas na sala">
        {people.map((person) => (
          <PersonV1
            key={person.id}
            person={person}
            live={live}
            says
            repeated={repeated.has(person.id)}
          />
        ))}
      </ul>
    </div>
  );
}

/** The room's QR, big enough to be read from the back of the room on a projector. */
function RoomQrV1({ code }: Readonly<{ code: string }>) {
  const { size, path } = useMemo(() => qrPathV1(roomLinkV1(code)), [code]);
  return (
    <svg
      className="council-live-full__qr"
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="QR para entrar na votação"
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}

/** The people of the room as its drawing seats them, each with the first name. */
export function roomPeopleV1(participants: CouncilLiveRoomV1['participants']) {
  return participants.map((person) => ({
    name: councilLiveFirstNameV1(person.name),
    role: person.role,
    look: person.look,
    chair: person.chair,
    me: false,
  }));
}

/** `room`: none while it is being opened. */
type CoverPropsV1 = Readonly<{
  room: CouncilLiveRoomV1 | null;
  year: number | null;
  live: CouncilLiveV1;
  full: boolean;
}>;

/** Starts with who came in: the vote shows, not the QR asked for before. */
function startV1(live: CouncilLiveV1) {
  live.setShowingCode(false);
  void live.send({ operation: 'start' });
}

/** The full screen's buttons, as the Conselho's signs hung at the top of the room: starting with
 * who came in (or back to the vote) on its own line, leaving the full screen and cancelling under
 * it. */
function CoverActionsV1({ room, live, full, onToggle }: CoverPropsV1 & { onToggle: () => void }) {
  const lobby = room?.phase !== 'running';
  const busy = live.busy || !room;
  const { cancel, asked } = useCancelRoomV1(room, live);
  return (
    <div className="council-live-full__signs">
      <div className="council-live-signs">
        <button
          type="button"
          className="council-sign council-sign--marquee"
          disabled={lobby && busy}
          onClick={() => (lobby ? startV1(live) : live.setShowingCode(false))}
        >
          <span className="council-sign__lights" aria-hidden="true" />
          {lobby ? 'Iniciar com os presentes' : 'Voltar à votação'}
        </button>
        {full ? (
          <button type="button" className="council-sign council-sign--cream" onClick={onToggle}>
            <Minimize2 aria-hidden="true" />
            Sair da tela cheia
          </button>
        ) : null}
        {lobby ? (
          <button
            type="button"
            className="council-sign council-sign--cream"
            disabled={busy}
            onClick={cancel}
          >
            Cancelar
          </button>
        ) : null}
      </div>
      {asked}
    </div>
  );
}

/** Round the QR's card all the time, a stretch of the blue line the tables draw while they read
 * (ReadingTraceV1), so the eye finds where to aim the phone. */
function QrTraceV1() {
  const svg = useRef<SVGSVGElement>(null);
  const { width, height, radius } = useTraceBoxV1(svg);
  return (
    <svg ref={svg} className="reading-trace council-live-full__trace" aria-hidden="true">
      {width > 0 ? (
        <rect
          x="1"
          y="1"
          width={width - 2}
          height={height - 2}
          rx={Math.max(radius - 1, 0)}
          pathLength="100"
        />
      ) : null}
    </svg>
  );
}

/** The screen people join from: the room the phones show, with everyone in it, drawn over the whole
 * screen; over it, the QR and the buttons, each no bigger than what it holds, and who came in on
 * the wall. It shows as the room is asked for, the QR's place kept until the room answers. */
function CoverV1(props: CoverPropsV1 & { host: Element; onToggle: () => void }) {
  const { room, year, live, full, host } = props;
  const cover = useRef<HTMLElement>(null);
  const participants = room?.participants;
  const people = useMemo(() => roomPeopleV1(participants ?? []), [participants]);
  // The page under it may have been scrolled: the cover starts at its top. The focus, left on a
  // button now gone, comes to the cover.
  useEffect(() => {
    if (full) host.scrollTo(0, 0);
    cover.current?.focus();
  }, [host, full]);
  // Over the page (no full screen), what is under the cover cannot be reached either.
  useEffect(() => {
    if (full) return;
    const under = [...document.body.children].filter(
      (node) => node !== cover.current && !node.hasAttribute('inert'),
    );
    for (const node of under) node.setAttribute('inert', '');
    return () => {
      for (const node of under) node.removeAttribute('inert');
    };
  }, [full]);
  return createPortal(
    <section
      ref={cover}
      tabIndex={-1}
      className={full ? 'council-live-full' : 'council-live-full council-live-full--overlay'}
      aria-labelledby="council-live-full-title"
    >
      <RoomSceneV1 people={people} year={room?.year ?? year} className="council-live-full__room" />
      <Card className="council-live-full__join">
        <QrTraceV1 />
        <h3 id="council-live-full-title" className="council-live-full__title">
          Entre pelo celular
        </h3>
        {room ? (
          <RoomQrV1 code={room.code} />
        ) : (
          <span className="council-live-full__qr" data-waiting aria-hidden="true" />
        )}
        <p className="council-live-full__link">
          {location.host}/conselho
          {room ? (
            <span
              className="council-live-full__code"
              aria-label={`Código ${[...room.code].join(' ')}`}
            >
              {room.code.slice(0, 3)} {room.code.slice(3)}
            </span>
          ) : (
            <span className="council-live-full__code" aria-hidden="true">
              {'\u00a0'}
            </span>
          )}
        </p>
      </Card>
      <CoverActionsV1 {...props} />
      <div className="council-live-full__aside">
        <WallV1 people={participants ?? []} live={live} />
        {live.connected && !live.failure ? null : (
          <Card className="council-live-full__side">
            {live.connected ? null : (
              <Chip color="warning" variant="soft" className="self-start">
                <Chip.Label>Reconectando…</Chip.Label>
              </Chip>
            )}
            <RoomFailureV1 live={live} />
          </Card>
        )}
      </div>
    </section>,
    host,
  );
}

/** Cancelling the room before the meeting starts: asked first once someone is in it (everyone
 * would have to come in again); with nobody in, it just goes. */
function useCancelRoomV1(room: CouncilLiveRoomV1 | null, live: CouncilLiveV1) {
  const [asking, setAsking] = useState(false);
  const end = () => void live.send({ operation: 'end' });
  return {
    cancel: () => (room?.participants.length ? setAsking(true) : end()),
    asked: (
      <ConfirmV1
        open={asking}
        onOpenChange={setAsking}
        heading="Cancelar a reunião?"
        body="Quem já entrou pelo celular terá de entrar de novo."
        action="Cancelar reunião"
        dismiss="Manter"
        onConfirm={end}
      />
    ),
  };
}

/** A question before something that cannot be undone (or, not `danger`, that comes too early); with
 * a `phrase`, only once it is typed. */
function ConfirmV1({
  open,
  onOpenChange,
  heading,
  body,
  action,
  dismiss = 'Cancelar',
  phrase,
  danger = true,
  onConfirm,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: string;
  body?: string;
  action: string;
  /** What the button that gives up says. */
  dismiss?: string;
  phrase?: string;
  danger?: boolean;
  onConfirm: () => void;
}>) {
  const [typed, setTyped] = useState('');
  const close = () => {
    setTyped('');
    onOpenChange(false);
  };
  const unsaid = phrase !== undefined && typed.trim().toLocaleUpperCase('pt-BR') !== phrase;
  const confirm = () => {
    close();
    onConfirm();
  };
  return (
    <AlertDialog.Backdrop isOpen={open} onOpenChange={(next) => (next ? undefined : close())}>
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>{heading}</AlertDialog.Heading>
          </AlertDialog.Header>
          {body || phrase ? (
            <AlertDialog.Body className="grid gap-4">
              {body}
              {phrase ? (
                <TextField fullWidth autoFocus value={typed} onChange={setTyped}>
                  <Label>
                    Digite <strong>{phrase}</strong> para confirmar
                  </Label>
                  <Input
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={phrase}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !unsaid) confirm();
                    }}
                  />
                </TextField>
              ) : null}
            </AlertDialog.Body>
          ) : null}
          <AlertDialog.Footer>
            <Button variant="secondary" onPress={close}>
              {dismiss}
            </Button>
            <Button variant={danger ? 'danger' : 'primary'} isDisabled={unsaid} onPress={confirm}>
              {action}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** Where the meeting stands, or that the line to the room dropped: at the top left of the page,
 * red while the vote is on. */
export function RoomStateV1({
  room,
  live,
}: Readonly<{ room: CouncilLiveRoomV1 | null; live: CouncilLiveV1 }>) {
  if (!room) return null;
  if (!live.connected)
    return (
      <Chip color="warning" variant="soft" className="council-meeting__state">
        <Chip.Label>Reconectando…</Chip.Label>
      </Chip>
    );
  const running = room.phase === 'running';
  return (
    <Chip
      color={running ? 'danger' : 'default'}
      variant="soft"
      className="council-meeting__state"
      data-live={running || undefined}
    >
      <Chip.Label>{running ? 'Ao vivo' : 'Aguardando início'}</Chip.Label>
    </Chip>
  );
}

/** The room in the side panel: who is in it, the Centro's own votes (always there with
 * nobody to vote by phone), the QR and the full screen, the clearings (`children`) and, last, the
 * way on (start with who came, or end). */
function RoomControlsV1({
  room,
  live,
  full,
  concluded,
  onToggle,
  children,
}: Readonly<{
  room: CouncilLiveRoomV1;
  live: CouncilLiveV1;
  full: boolean;
  concluded: boolean;
  onToggle: () => void;
  children: ReactNode;
}>) {
  const [ending, setEnding] = useState(false);
  const lobby = room.phase === 'lobby';
  const { cancel, asked } = useCancelRoomV1(room, live);
  return (
    <>
      <div className="council-meeting__bar">
        <div className="council-meeting__votes">
          <Popover>
            <Button size="sm" variant="secondary">
              {repeatedPeopleV1(room.participants).size ? (
                <TriangleAlert
                  size={15}
                  className="council-meeting__repeated"
                  aria-label="Nomes repetidos"
                />
              ) : (
                <Users size={15} aria-hidden="true" />
              )}
              {room.participants.length} na sala
            </Button>
            <Popover.Content className="council-meeting__popover">
              <Popover.Dialog aria-label="Pessoas na sala">
                <PeopleV1 room={room} live={live} />
              </Popover.Dialog>
            </Popover.Content>
          </Popover>
          {lobby ? null : (
            <Button
              size="sm"
              variant="secondary"
              isDisabled={!live.phones}
              onPress={live.toggleManual}
            >
              <Hand size={15} aria-hidden="true" />
              {live.phones && live.manual ? 'Ocultar manual' : 'Votação manual'}
            </Button>
          )}
        </div>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label="Mostrar o QR"
          className="council-meeting__qr"
          onPress={() => {
            enterFullscreenV1();
            // In the lobby the full screen already shows it; during the vote it is asked for.
            if (!lobby) live.setShowingCode(true);
          }}
        >
          <QrCode size={16} aria-hidden="true" />
        </Button>
        <FullscreenToggleV1 full={full} onToggle={onToggle} />
      </div>
      {children}
      {lobby ? (
        <>
          <Button variant="primary" fullWidth isDisabled={live.busy} onPress={() => startV1(live)}>
            Iniciar com os presentes
          </Button>
          <Button variant="ghost" size="sm" fullWidth isDisabled={live.busy} onPress={cancel}>
            Cancelar
          </Button>
          {asked}
        </>
      ) : (
        <Button
          variant="danger"
          fullWidth
          className="council-meeting__end"
          data-ready={concluded || undefined}
          isDisabled={live.busy}
          onPress={() => setEnding(true)}
        >
          Encerrar votação
        </Button>
      )}
      <ConfirmV1
        open={ending}
        onOpenChange={setEnding}
        heading="Encerrar a votação?"
        body="Os celulares saem da sala. O que já foi registrado no Conselho continua."
        action="Encerrar"
        onConfirm={() => void live.send({ operation: 'end' })}
      />
    </>
  );
}

/** Clearing the Conselho of the class on screen and of the whole school: null when there is nothing
 * to clear. */
export type CouncilResetsV1 = {
  readonly year: number;
  readonly classLabel: string;
  readonly busy: boolean;
  readonly onClass: (() => void) | null;
  readonly onSchool: (() => void) | null;
};

/** The two clearings, side by side and always there, each asked first; the school's only with its
 * phrase typed. */
function ResetsV1({ year, classLabel, busy, onClass, onSchool }: CouncilResetsV1) {
  const [asking, setAsking] = useState<'class' | 'school' | null>(null);
  return (
    <div className="council-meeting__resets">
      <Button
        variant="outline"
        size="sm"
        isDisabled={busy || !onClass}
        onPress={() => setAsking('class')}
      >
        <RotateCcw size={15} aria-hidden="true" />
        Zerar turma
      </Button>
      <Button
        variant="outline"
        size="sm"
        isDisabled={busy || !onSchool}
        onPress={() => setAsking('school')}
      >
        <RotateCcw size={15} aria-hidden="true" />
        Zerar escola
      </Button>
      <ConfirmV1
        open={asking === 'class'}
        onOpenChange={() => setAsking(null)}
        heading={`Zerar o Conselho do ${classLabel}?`}
        body="Os votos, as decisões e os motivos de todos os alunos da turma serão apagados. Não dá para desfazer."
        action="Zerar"
        onConfirm={() => onClass?.()}
      />
      <ConfirmV1
        open={asking === 'school'}
        onOpenChange={() => setAsking(null)}
        heading="Zerar o Conselho da escola inteira?"
        body={`Os votos, as decisões e os motivos de todos os alunos, em todas as turmas de ${year}, serão apagados. Não dá para desfazer.`}
        action="Zerar escola"
        phrase={COUNCIL_RESET_SCHOOL_PHRASE_V3}
        onConfirm={() => onSchool?.()}
      />
    </div>
  );
}

/** Whether the classes show (`shown`), and whether the eye did it (its focus follows it). */
type OnShowV1 = (shown: boolean, byEye: boolean) => void;

/** Starts the vote, inside the press (the full screen asks for the person's gesture): the classes
 * show too, so a room refused is said there. */
export function beginVoteV1(live: CouncilLiveV1, year: number | null, onShow: OnShowV1) {
  enterFullscreenV1();
  onShow(true, false);
  void live.open(year);
}

/**
 * Starting the vote in the column of the classes, with the eye beside it that hides them again
 * (the room drawn has its own, see the page). `focusEye`: the eye just moved here from the room,
 * and the focus goes with it.
 */
function StartVoteV1({
  live,
  year,
  onShow,
  focusEye,
}: Readonly<{ live: CouncilLiveV1; year: number | null; onShow: OnShowV1; focusEye: boolean }>) {
  return (
    <div className="council-start">
      <Button
        variant="primary"
        isDisabled={live.busy}
        onPress={() => beginVoteV1(live, year, onShow)}
      >
        Abrir votação
      </Button>
      <Button
        isIconOnly
        variant="secondary"
        autoFocus={focusEye}
        aria-label="Ocultar os alunos do Conselho"
        onPress={() => onShow(false, true)}
      >
        <EyeOff size={18} />
      </Button>
    </div>
  );
}

/** The meeting in the side panel, under the school's counts: starting it (the room for the phones,
 * in full screen), the room while it goes on, and clearing the class or the school. The screen people join from
 * covers the full screen. With every student of the school decided (`concluded`), the way out calls
 * for itself. */
export function CouncilMeetingV1({
  live,
  year,
  resets,
  concluded = false,
  onEnded,
  onCancelled,
  onShow,
  focusEye,
}: Readonly<{
  live: CouncilLiveV1;
  year: number | null;
  resets: CouncilResetsV1 | null;
  concluded?: boolean;
  /** The room is gone after the vote went on in it: its summary opens. */
  onEnded?: () => void;
  /** The room is gone before the vote started in it (cancelled, or past its hours). */
  onCancelled?: () => void;
  /** The eye beside "Abrir votação": hides the classes (see `StartVoteV1`). */
  onShow: OnShowV1;
  focusEye: boolean;
}>) {
  const [full, toggle] = useFullscreenV1();
  const room = live.room;
  const self = useRef<HTMLElement>(null);
  const covering = room ? room.phase === 'lobby' || live.showingCode : live.opening;
  const host = covering ? coverHostV1(full) : null;
  const covered = host !== null;
  // Out of the full screen, the QR asked for during the vote is not waiting to come back.
  const wasFull = useRef(full);
  useEffect(() => {
    if (wasFull.current && !full) live.setShowingCode(false);
    wasFull.current = full;
  }, [full, live.setShowingCode]);
  // The vote over (ended or cancelled here, on another screen, or past the room's hours): the
  // full screen opened for it closes with it; a vote that went on gives its summary, one that
  // never started goes back to the start.
  const open = room !== null;
  const wasOpen = useRef(open);
  const ran = useRef(false);
  const running = room?.phase === 'running';
  useEffect(() => {
    if (running) ran.current = true;
  }, [running]);
  const after = useRef({ onEnded, onCancelled });
  useEffect(() => {
    after.current = { onEnded, onCancelled };
  });
  useEffect(() => {
    if (wasOpen.current && !open) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      if (ran.current) after.current.onEnded?.();
      else after.current.onCancelled?.();
      ran.current = false;
    }
    wasOpen.current = open;
  }, [open]);
  // A control gone, or turned off, with the focus on it (the cover, Zerar turma and Zerar escola, the
  // room's buttons when it starts or ends): the focus comes back here, never taken from elsewhere nor on the first render.
  const phase = room?.phase ?? null;
  const onClass = Boolean(resets?.onClass);
  const onSchool = Boolean(resets?.onSchool);
  const before = useRef({ phase, onClass, onSchool, covered });
  useEffect(() => {
    const was = before.current;
    before.current = { phase, onClass, onSchool, covered };
    const uncovered = was.covered && !covered;
    const removed =
      (was.onClass && !onClass) ||
      (was.onSchool && !onSchool) ||
      (was.phase !== null && was.phase !== phase);
    const at = document.activeElement;
    const lost = at === document.body || at?.matches('.council-meeting :disabled');
    if (uncovered || (removed && lost)) self.current?.focus();
  }, [phase, onClass, onSchool, covered]);
  // Another class on screen meanwhile (this screen may only follow): its question closes.
  const clearing = resets ? <ResetsV1 key={resets.classLabel} {...resets} /> : null;
  return (
    <section ref={self} tabIndex={-1} className="council-meeting" aria-label="Votação">
      {room ? (
        <RoomControlsV1 room={room} live={live} full={full} concluded={concluded} onToggle={toggle}>
          {clearing}
        </RoomControlsV1>
      ) : (
        <>
          {/* The way out of the full screen stays where it is during the meeting. */}
          {full ? (
            <div className="council-meeting__tools">
              <FullscreenToggleV1 full={full} onToggle={toggle} />
            </div>
          ) : null}
          <StartVoteV1 live={live} year={year} onShow={onShow} focusEye={focusEye} />
          {clearing}
        </>
      )}
      <RoomFailureV1 live={live} />
      {host ? (
        <CoverV1 room={room} year={year} live={live} full={full} host={host} onToggle={toggle} />
      ) : null}
    </section>
  );
}

/** The result shown, in its colour: how many voted under it, or the director's tie-break when the
 * votes are even. */
function RevealedV1({
  room,
  director,
  counted,
}: Readonly<{ room: CouncilLiveRoomV1; director: boolean; counted: string }>) {
  const { approve, reject, tiebreak } = room.tally;
  const outcome = outcomeOf({ approve, reject }, tiebreak);
  let word = 'Empate';
  if (outcome === 'approved') word = 'Aprovado';
  if (outcome === 'rejected') word = 'Reprovado';
  let tie: string | null = null;
  if (tiebreak) tie = `Desempate do diretor: ${tiebreak === 'approve' ? 'Aprovar' : 'Reprovar'}`;
  else if (!outcome && director) tie = 'Aguardando o desempate do diretor';
  return (
    <>
      <strong className="council-live-score__word">{word}</strong>
      <span className="council-live-score__note" data-tie={tie ? true : undefined}>
        {tie ?? counted}
      </span>
    </>
  );
}

const NAMES_V1 = new Intl.ListFormat('pt-BR');
/** Up to this many missing are named beside the count. */
const NAMED_V1 = 5;

/** How many of the phones voted, in a ring, how many are missing and, when few, who. */
function CountV1({ room }: Readonly<{ room: CouncilLiveRoomV1 }>) {
  const { voted, voters } = room.tally;
  const missing = room.participants.filter((person) => person.votes && !person.voted);
  const left = missing.length === 1 ? 'Falta 1 voto' : `Faltam ${missing.length} votos`;
  return (
    <div className="council-live-score__count">
      {/* The count beside the ring, not in it: what is inside a progress bar is not read aloud. */}
      <div className="council-live-score__ring">
        <ProgressCircle
          aria-label="Quantos votaram"
          color={missing.length ? 'accent' : 'success'}
          value={voted}
          maxValue={Math.max(voters, 1)}
        >
          <ProgressCircle.Track>
            <ProgressCircle.TrackCircle />
            <ProgressCircle.FillCircle />
          </ProgressCircle.Track>
        </ProgressCircle>
        <output aria-live="polite">
          <strong>{voted}</strong> de {voters}
        </output>
      </div>
      <p>
        <strong>{missing.length ? left : 'Todos votaram'}</strong>
        {missing.length && missing.length <= NAMED_V1 ? (
          <span>{NAMES_V1.format(missing.map((person) => person.name))}</span>
        ) : null}
      </p>
    </div>
  );
}

/** One side of the score: its count and, for the manual votes, the buttons that take the last one
 * back and add one. */
function SideV1({
  kind,
  label,
  value,
  winner,
  manual,
  waiting,
  onAdd,
  onDrop,
}: Readonly<{
  kind: 'approve' | 'reject';
  label: string;
  value: number;
  winner: boolean;
  /** The Centro's votes on this side; none while the manual votes are hidden. */
  manual: number | null;
  /** The room has not taken the student yet: a vote now would be lost. */
  waiting: boolean;
  onAdd: () => void;
  onDrop: () => void;
}>) {
  const Mark = kind === 'approve' ? Check : X;
  return (
    <fieldset
      className="council-live-score__side"
      data-kind={kind}
      data-winner={winner || undefined}
      aria-label={label}
    >
      <span className="council-live-score__mark" aria-hidden="true">
        <Mark size={20} strokeWidth={3} />
      </span>
      <span className="council-live-score__total">
        <output aria-live="polite">{value}</output>
        <span aria-hidden="true">{label}</span>
      </span>
      {manual === null ? null : (
        <span className="council-live-score__manual">
          <button
            type="button"
            aria-label={`Tirar um voto manual de ${label.toLowerCase()}`}
            disabled={waiting}
            // Not `disabled`: the focus stays on it as the last vote goes.
            aria-disabled={manual === 0 || undefined}
            onClick={manual ? onDrop : undefined}
          >
            <Minus size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Um voto manual para ${label.toLowerCase()}`}
            disabled={waiting || value === 99}
            onClick={onAdd}
          >
            <Plus size={15} aria-hidden="true" />
          </button>
        </span>
      )}
    </fieldset>
  );
}

/** The line under the score: how much of the room voted and, once the result is shown, how the
 * votes split. */
function BarV1({
  tally,
  phones,
}: Readonly<{ tally: CouncilLiveRoomV1['tally']; phones: boolean }>) {
  const { revealed, approve, reject, voted, voters } = tally;
  // With nobody voting by phone there is no one to wait for: the line fills with the result.
  const parts = revealed
    ? { approve, reject }
    : { voted: phones ? voted : 0, missing: phones ? Math.max(voters - voted, 0) : 1 };
  return (
    <div className="council-live-score__bar" aria-hidden="true">
      {Object.entries(parts).map(([kind, votes]) => (
        <span key={kind} data-kind={kind} style={{ flexGrow: votes }} />
      ))}
    </div>
  );
}

/** Someone who votes, in colour once voted, and, under the pointer, the way to take them out of the
 * room: asked first, with its word typed. */
function VoterV1({
  person,
  onRemove,
}: Readonly<{ person: CouncilLiveParticipantV1; onRemove: () => void }>) {
  const [asking, setAsking] = useState(false);
  return (
    <li data-voted={person.voted || undefined}>
      <span className="council-live-ballot__face">
        <PersonFaceV1 look={person.look} />
        {person.voted ? <Check size={9} strokeWidth={4.5} aria-hidden="true" /> : null}
        <button
          type="button"
          className="council-live-ballot__remove"
          aria-label={`Tirar ${person.name} da reunião`}
          onClick={() => setAsking(true)}
        >
          <X strokeWidth={3} aria-hidden="true" />
        </button>
      </span>
      {person.name}
      <span className="sr-only">{person.voted ? ', já votou' : ', ainda não votou'}</span>
      <ConfirmV1
        open={asking}
        onOpenChange={setAsking}
        heading={`Tirar ${person.name} da reunião?`}
        phrase="SIM"
        action="Tirar"
        onConfirm={onRemove}
      />
    </li>
  );
}

/** Who votes, so who is missing shows at a glance, and each of the Centro's votes. */
function VotersV1({ room, onRemove }: Readonly<{ room: CouncilLiveRoomV1; onRemove: RemoveV1 }>) {
  const people = room.participants.filter((person) => person.votes);
  const { unknown } = room.tally;
  return (
    <ul className="council-live-ballot__people" aria-label="Quem vota">
      {people.map((person) => (
        <VoterV1 key={person.id} person={person} onRemove={() => onRemove(person.id)} />
      ))}
      {unknown.map((vote) => (
        <li key={`u${vote.n}`} data-voted>
          <span className="council-live-ballot__face">
            <UnknownFaceV1 />
            <Check size={9} strokeWidth={4.5} aria-hidden="true" />
          </span>
          <span>Manual</span>
        </li>
      ))}
      {people.length || unknown.length ? null : (
        <li className="council-live-ballot__none">Nenhum voto ainda</li>
      )}
    </ul>
  );
}

/** What stands in place of the vote for a student nobody votes on. */
export type BallotNoticeV1 = { readonly title: string; readonly detail?: string };

/** The student before or after, at the edges of the card: always in the same place, to go through the
 * class without moving the pointer. */
function StepV1({
  label,
  onPress,
  children,
}: Readonly<{ label: string; onPress: (() => void) | null; children: ReactNode }>) {
  return (
    <Button
      isIconOnly
      variant="tertiary"
      className="council-live-ballot__step"
      aria-label={label}
      isDisabled={!onPress}
      onPress={() => onPress?.()}
    >
      {children}
    </Button>
  );
}

type RemoveV1 = (participantId: string) => void;
type VoteV1 = Readonly<{
  room: CouncilLiveRoomV1;
  /** Someone in the room votes by phone. */
  phones: boolean;
  manual: boolean;
  /** The room has not taken the student on screen yet. */
  waiting: boolean;
  busy: boolean;
  onReveal: () => void;
  onVote: (choice: 'approve' | 'reject') => void;
  onDrop: (choice: 'approve' | 'reject') => void;
}>;

/** How the vote goes, in one piece: the count and the button of the result; with the manual votes or
 * the result, the two sides face each other, over the line of the votes. */
function ScoreV1({ room, phones, manual, waiting, busy, onReveal, onVote, onDrop }: VoteV1) {
  const { voted, voters, approve, reject, unknown, tiebreak, revealed } = room.tally;
  // Voting or not, the director in the room breaks the tie.
  const director = room.participants.some((person) => person.role === 'director');
  const outcome = revealed ? outcomeOf({ approve, reject }, tiebreak) : null;
  const sides = manual || revealed;
  const missing = phones && voted < voters;
  let counted = voted === 1 ? '1 voto' : `${voted} votos`;
  if (phones) counted = `${voted} de ${voters} ${voted === 1 ? 'votou' : 'votaram'}`;
  const side = (kind: 'approve' | 'reject', label: string) => {
    const added = unknown.filter((vote) => vote.choice === kind).length;
    // Before the result only the Centro's own votes: nobody sees the totals until it is shown.
    const total = kind === 'approve' ? approve : reject;
    return (
      <SideV1
        kind={kind}
        label={label}
        value={revealed ? total : added}
        winner={outcome === (kind === 'approve' ? 'approved' : 'rejected')}
        manual={manual ? added : null}
        waiting={waiting}
        onAdd={() => onVote(kind)}
        onDrop={() => onDrop(kind)}
      />
    );
  };
  return (
    <div
      className="council-live-score"
      data-sides={sides || undefined}
      data-outcome={revealed ? (outcome ?? 'tie') : undefined}
    >
      {sides ? side('approve', 'Aprovar') : <CountV1 room={room} />}
      <OutcomeV1
        room={room}
        director={director}
        counted={counted}
        missing={missing}
        ready={phones && !missing}
        isDisabled={busy || waiting || approve + reject === 0}
        onReveal={onReveal}
      />
      {sides ? side('reject', 'Reprovar') : null}
      {sides ? <BarV1 tally={room.tally} phones={phones} /> : null}
    </div>
  );
}

/** The vote for the student on screen, in one card under the student's: how many voted and who, the
 * Centro's own votes (`manual`: for who has no phone, or with nobody in the room) and the result,
 * shown to every screen at once when the coordinator asks for it, with each side's votes. A student
 * nobody votes on has the same card, with why (`notice`): the student's never moves. */
export function CouncilLiveBallotV1({
  notice,
  steps,
  onRemove,
  children,
  ...vote
}: VoteV1 &
  Readonly<{
    notice: BallotNoticeV1 | null;
    /** The students before and after (none at an end), in a class of more than one. */
    steps: Readonly<{ previous: (() => void) | null; next: (() => void) | null }> | null;
    /** Takes someone out of the room. */
    onRemove: RemoveV1;
    /** What is said of the student, over the vote. */
    children: ReactNode;
  }>) {
  const row = useRef<HTMLDivElement>(null);
  const [first, last] = [steps?.previous === null, steps?.next === null];
  // At an end of the class the button turns off: the focus left on it goes to the other one.
  useEffect(() => {
    if (document.activeElement?.matches('.council-live-ballot__step:disabled'))
      row.current?.querySelector<HTMLElement>('.council-live-ballot__step:not(:disabled)')?.focus();
  }, [first, last]);
  return (
    <div className="council-live-ballot">
      {children}
      <div ref={row} className="council-live-ballot__row">
        {steps ? (
          <StepV1 label="Aluno anterior" onPress={steps.previous}>
            <ChevronLeft size={20} aria-hidden="true" />
          </StepV1>
        ) : null}
        {notice ? (
          <p className="council-live-ballot__notice" data-detail={notice.detail ? '' : undefined}>
            <strong>{notice.title}</strong>
            {notice.detail}
          </p>
        ) : (
          <ScoreV1 {...vote} />
        )}
        {steps ? (
          <StepV1 label="Próximo aluno" onPress={steps.next}>
            <ChevronRight size={20} aria-hidden="true" />
          </StepV1>
        ) : null}
      </div>
      {notice ? null : <VotersV1 room={vote.room} onRemove={onRemove} />}
    </div>
  );
}

/** A figure without a face of its own, for a vote of the Centro. */
function UnknownFaceV1() {
  return (
    <svg viewBox="0 0 24 24" className="council-live-ballot__unknown" aria-hidden="true">
      <circle cx="12" cy="8.5" r="5" />
      <path d="M3 23 C3 16 7.5 14 12 14 S21 16 21 23 Z" />
    </svg>
  );
}

/** The button (asked first while someone has not voted), and the result in its place once shown: the
 * box stays, so the focus left on the button comes to it and the result is announced. */
function OutcomeV1({
  room,
  director,
  counted,
  missing,
  ready,
  isDisabled,
  onReveal,
}: Readonly<{
  room: CouncilLiveRoomV1;
  director: boolean;
  /** How many voted, in words. */
  counted: string;
  /** Someone in the room has not voted yet. */
  missing: boolean;
  ready: boolean;
  isDisabled: boolean;
  onReveal: () => void;
}>) {
  const revealed = room.tally.revealed;
  const [asking, setAsking] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const wasRevealed = useRef(revealed);
  useEffect(() => {
    const lost = document.activeElement === document.body;
    if (revealed && !wasRevealed.current && lost) box.current?.focus();
    wasRevealed.current = revealed;
  }, [revealed]);
  return (
    <div ref={box} tabIndex={-1} className="council-live-score__outcome">
      <output aria-live="polite">
        {revealed ? <RevealedV1 room={room} director={director} counted={counted} /> : null}
      </output>
      {revealed ? null : (
        <>
          <Button
            variant="primary"
            fullWidth
            className="council-live-score__reveal"
            data-ready={ready || undefined}
            isDisabled={isDisabled}
            onPress={() => (missing ? setAsking(true) : onReveal())}
          >
            <Eye size={18} aria-hidden="true" />
            Mostrar resultado
          </Button>
          <span className="council-live-score__note">{counted}</span>
          <ConfirmV1
            open={asking}
            onOpenChange={setAsking}
            heading="Mostrar o resultado sem todos terem votado?"
            action="Mostrar"
            danger={false}
            onConfirm={onReveal}
          />
        </>
      )}
    </div>
  );
}
