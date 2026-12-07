import './council-live-v1.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertDialog, Button, Chip, Switch } from '@heroui/react';
import { Check, Maximize2, Minimize2, QrCode, Smartphone, X } from 'lucide-react';
import type {
  CouncilLiveParticipantV1,
  CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import type {
  RelationalCouncilStudentV3,
  RelationalCouncilWorkspaceV3,
} from '../../../../../shared/gradebook-contracts/council/relational-council-v3';
import {
  liveCardV1,
  qrPathV1,
  readClassRecordsV1,
  roomLinkV1,
  screenPhotoV1,
  type LiveRecordV1,
} from './council-live-client-v1';
import type { CouncilLiveV1 } from './use-council-live-v1';

type VotesV1 = { readonly approve: number; readonly reject: number };

/** The page, or the whole screen for the projector. */
function useFullscreenV1() {
  const [on, setOn] = useState(() => Boolean(document.fullscreenElement));
  useEffect(() => {
    const update = () => setOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.querySelector('.council-page')?.requestFullscreen?.();
  };
  return [on, toggle] as const;
}
function FullscreenButtonV1() {
  const [on, toggle] = useFullscreenV1();
  if (!document.fullscreenEnabled) return null;
  return (
    <Button variant="secondary" onPress={toggle}>
      {on ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
      {on ? 'Sair da tela cheia' : 'Tela cheia'}
    </Button>
  );
}

/** Opens the room. */
export function CouncilLiveStartV1({ live }: Readonly<{ live: CouncilLiveV1 }>) {
  return (
    <div className="council-live-start">
      <Button variant="secondary" isDisabled={live.busy} onPress={() => void live.open()}>
        <Smartphone size={16} aria-hidden="true" />
        Votação pelo celular
      </Button>
      {live.failure ? (
        <p className="council-live-start__failure" role="alert">
          A votação pelo celular está indisponível agora.
        </p>
      ) : null}
    </div>
  );
}

/** One person of the room: present or not, voted or not, votes on this class or only follows,
 * and the way out. */
function PersonV1({
  person,
  room,
  live,
}: Readonly<{ person: CouncilLiveParticipantV1; room: CouncilLiveRoomV1; live: CouncilLiveV1 }>) {
  const ballotOpen = room.ballot === 'open' && person.votes;
  return (
    <li className="council-live-person" data-online={person.online || undefined}>
      <span className="council-live-person__dot" aria-hidden="true" />
      <span className="council-live-person__name">
        {person.name}
        <span className="sr-only">{person.online ? ', conectado' : ', sem conexão'}</span>
      </span>
      {ballotOpen ? (
        <span className="council-live-person__voted" data-voted={person.voted || undefined}>
          {person.voted ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : null}
          <span className="sr-only">{person.voted ? 'já votou' : 'ainda não votou'}</span>
        </span>
      ) : null}
      <Switch
        size="sm"
        isSelected={person.votes}
        isDisabled={live.busy}
        aria-label={
          room.card ? `${person.name} vota no ${room.card.classLabel}` : `${person.name} vota`
        }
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
  if (!people.length) return <p className="council-live-people__empty">Ninguém entrou ainda</p>;
  const present = people.length;
  return (
    <div className="council-live-people">
      {/* Over the column of the switches: whether each one votes on the class on screen. */}
      <p className="council-live-people__caption" aria-hidden="true">
        <span>{present === 1 ? '1 na sala' : `${present} na sala`}</span>
        <span>Vota</span>
      </p>
      <ul aria-label="Pessoas na sala">
        {people.map((person) => (
          <PersonV1 key={person.id} person={person} room={room} live={live} />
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
      className="council-live-code__qr"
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

/** The screen people join from: the QR, the link and the code, and who came in. */
export function CouncilLiveCodeV1({
  room,
  live,
}: Readonly<{ room: CouncilLiveRoomV1; live: CouncilLiveV1 }>) {
  const lobby = room.phase === 'lobby';
  return (
    <section className="council-live-code" aria-labelledby="council-live-code-title">
      <RoomQrV1 code={room.code} />
      <div className="council-live-code__side">
        <h3 id="council-live-code-title" className="council-live-code__title">
          Entre pelo celular
        </h3>
        <p className="council-live-code__link">
          {location.host}/conselho
          <span
            className="council-live-code__code"
            aria-label={`Código ${[...room.code].join(' ')}`}
          >
            {room.code.slice(0, 3)} {room.code.slice(3)}
          </span>
        </p>
        <PeopleV1 room={room} live={live} />
        <div className="council-live-code__actions">
          {lobby ? (
            <Button
              variant="primary"
              isDisabled={live.busy}
              onPress={() => void live.send({ operation: 'start' })}
            >
              Iniciar com os presentes
            </Button>
          ) : (
            <Button variant="primary" onPress={() => live.setShowingCode(false)}>
              Voltar à votação
            </Button>
          )}
          <FullscreenButtonV1 />
          {lobby ? (
            <Button
              variant="ghost"
              isDisabled={live.busy}
              onPress={() => void live.send({ operation: 'end' })}
            >
              Cancelar
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** The room while the meeting goes on, beside the queue: who is in it and the way to end it. */
export function CouncilLivePanelV1({
  room,
  live,
}: Readonly<{ room: CouncilLiveRoomV1; live: CouncilLiveV1 }>) {
  const [asking, setAsking] = useState(false);
  return (
    <section className="council-live-panel" aria-label="Votação pelo celular">
      <header className="council-live-panel__head">
        <Chip color="accent" variant="soft" className="council-live-panel__live">
          <Chip.Label>Ao vivo</Chip.Label>
        </Chip>
        <span className="council-live-panel__code">{room.code}</span>
        {live.connected ? null : (
          <Chip color="warning" variant="soft">
            <Chip.Label>Reconectando…</Chip.Label>
          </Chip>
        )}
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label="Mostrar o QR"
          className="council-live-panel__qr"
          onPress={() => live.setShowingCode(true)}
        >
          <QrCode size={17} aria-hidden="true" />
        </Button>
      </header>
      {live.failure ? (
        <p className="council-live-start__failure" role="alert">
          A sala não respondeu. Tente de novo.
        </p>
      ) : null}
      <PeopleV1 room={room} live={live} />
      <footer className="council-live-panel__foot">
        <FullscreenButtonV1 />
        <Button variant="ghost" isDisabled={live.busy} onPress={() => setAsking(true)}>
          Encerrar
        </Button>
      </footer>
      <AlertDialog.Backdrop isOpen={asking} onOpenChange={setAsking}>
        <AlertDialog.Container size="sm" placement="center">
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Heading>Encerrar a votação pelo celular?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              Os celulares saem da sala. O que já foi registrado no Conselho continua.
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button variant="secondary" onPress={() => setAsking(false)}>
                Cancelar
              </Button>
              <Button
                variant="danger"
                onPress={() => {
                  setAsking(false);
                  void live.send({ operation: 'end' });
                }}
              >
                Encerrar
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </section>
  );
}

/** The vote on the phones for the student on screen: open it, follow it as it goes, close it. */
export function CouncilLiveBallotV1({
  room,
  ready,
  busy,
  onOpen,
  onClose,
}: Readonly<{
  room: CouncilLiveRoomV1;
  /** The card on the phones is this student's, and the Conselho can record a vote on it. */
  ready: boolean;
  busy: boolean;
  onOpen: () => void;
  onClose: () => void;
}>) {
  const { voted, voters, approve, reject } = room.tally;
  if (room.ballot === 'open')
    return (
      <div className="council-live-ballot" data-ballot="open">
        <div className="council-live-ballot__progress">
          <meter min={0} max={Math.max(voters, 1)} value={voted} aria-hidden="true" />
          <output aria-live="polite">
            {voted} de {voters} {voters === 1 ? 'votou' : 'votaram'}
          </output>
        </div>
        <p className="council-live-ballot__counts">
          <span data-choice="approve">Aprovar {approve}</span>
          <span data-choice="reject">Reprovar {reject}</span>
        </p>
        <Button variant="primary" isDisabled={busy} onPress={onClose}>
          Encerrar votação
        </Button>
      </div>
    );
  return (
    <div className="council-live-ballot" data-ballot={room.ballot}>
      <Button
        variant={room.ballot === 'closed' ? 'secondary' : 'primary'}
        isDisabled={busy || !ready || voters === 0}
        onPress={onOpen}
      >
        <Smartphone size={16} aria-hidden="true" />
        {room.ballot === 'closed' ? 'Votar de novo' : 'Abrir votação'}
      </Button>
      <span className="council-live-ballot__voters">
        {voters === 1 ? '1 vota' : `${voters} votam`}
      </span>
    </div>
  );
}

/** Moving to another student or class with the vote open asks first (`guard`); going on closes
 * it, its votes recorded, and then moves. */
export function useLiveLeaveV1(room: CouncilLiveRoomV1 | null, close: () => Promise<boolean>) {
  // The move waiting for the answer, and the student's name, kept while the dialog fades out.
  const leaving = useRef<(() => void) | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [name, setName] = useState('');
  return {
    guard: (go: () => void) => {
      if (room?.ballot !== 'open') return go();
      leaving.current = go;
      setName(room.card?.name ?? '');
      setOpen(true);
    },
    dialog: {
      isOpen,
      name,
      onStay: () => {
        leaving.current = null;
        setOpen(false);
      },
      onGo: () => {
        // A second press while the first is on its way does nothing.
        const go = leaving.current;
        if (!go) return;
        leaving.current = null;
        setOpen(false);
        // Only once the votes are recorded: a close that failed keeps the student on screen.
        void close().then((recorded) => recorded && go());
      },
    },
  };
}

/** Asked when the coordinator moves to another student or class with the vote open: stay, or
 * close it (its votes recorded) and go on. */
export function CouncilLiveLeaveV1({
  isOpen,
  name,
  onStay,
  onGo,
}: Readonly<{ isOpen: boolean; name: string; onStay: () => void; onGo: () => void }>) {
  return (
    <AlertDialog.Backdrop isOpen={isOpen} onOpenChange={(open) => open || onStay()}>
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>A votação de {name} está aberta</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            Ao sair, a votação é encerrada e os votos são gravados.
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="secondary" onPress={onStay}>
              Continuar votando
            </Button>
            <Button variant="primary" onPress={onGo}>
              Encerrar e sair
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/**
 * What ties the room to the Conselho on screen. The student shown goes to the phones (with the
 * number and attendance of the Ficha and the photo on the card); closing the vote records its
 * counts with the Conselho's own `vote`, added to what was already counted by hand for the
 * student (someone without a phone); moving to another student with the vote open closes it
 * first.
 */
export function useLiveCouncilBridgeV1({
  live,
  workspace,
  student,
  situation,
  votes,
  onVote,
}: Readonly<{
  live: CouncilLiveV1;
  workspace: RelationalCouncilWorkspaceV3 | null;
  student: RelationalCouncilStudentV3 | null;
  situation: string;
  votes: VotesV1;
  onVote: (
    studentId: number,
    approve: number,
    reject: number,
    at: { readonly year: number; readonly classId: number },
  ) => void;
}>) {
  const latest = useRef({ live, votes, onVote });
  latest.current = { live, votes, onVote };
  const records = useRef(new Map<string, Promise<ReadonlyMap<number, LiveRecordV1>>>());

  // The room adds the phones to what was counted by hand and gives the total; it is recorded for
  // the card's own class, which may no longer be the one on screen.
  // True once the votes are recorded.
  const close = async () => {
    const room = await latest.current.live.send({ operation: 'ballot-close' });
    if (!room?.card || room.ballot !== 'closed') return false;
    const { studentId, year, classId } = room.card;
    latest.current.onVote(studentId, room.tally.approve, room.tally.reject, { year, classId });
    return true;
  };
  const open = () =>
    void latest.current.live.send({ operation: 'ballot-open', counted: latest.current.votes });

  const running = live.room?.phase === 'running';
  const classId = workspace?.classGroup.id;
  const year = workspace?.context.year;
  const key =
    running && student && classId && year ? `${year}:${classId}:${student.id}:${situation}` : null;
  useEffect(() => {
    if (!key || !student || !workspace) return;
    let cancelled = false;
    const recordsKey = `${workspace.context.year}:${workspace.classGroup.id}`;
    let classRecords = records.current.get(recordsKey);
    if (!classRecords) {
      classRecords = readClassRecordsV1(
        workspace.context.year,
        workspace.classGroup.id,
        new AbortController().signal,
      );
      records.current.set(recordsKey, classRecords);
    }
    const show = async (photo: string | null) => {
      const record = (await classRecords).get(student.id);
      if (cancelled) return;
      const room = latest.current.live.room;
      // The phones keep the last student while its open vote could not be recorded.
      const unrecorded = room?.ballot === 'open' && room.card?.studentId !== student.id;
      if (cancelled || (unrecorded && !(await close()))) return;
      await latest.current.live.send({
        operation: 'show',
        card: liveCardV1({
          student,
          year: workspace.context.year,
          classId: workspace.classGroup.id,
          classLabel: workspace.classGroup.name,
          situation,
          record,
          photo,
        }),
      });
    };
    void (async () => {
      let photo = screenPhotoV1(student.id);
      await show(photo);
      // The photo arrives on the card after it: the phones get it once it is there.
      for (let attempt = 0; !photo && attempt < 10 && !cancelled; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        photo = cancelled ? null : screenPhotoV1(student.id);
        if (photo) await show(photo);
      }
    })();
    return () => {
      cancelled = true;
    };
    // The key holds all the effect reads of the student and class on screen.
  }, [key]);

  return { open, close };
}
