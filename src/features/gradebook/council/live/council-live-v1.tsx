import './council-live-v1.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertDialog, Button, Chip } from '@heroui/react';
import { Check, Eye, Maximize2, Minimize2, QrCode, Smartphone, X } from 'lucide-react';
import type {
  CouncilLiveParticipantV1,
  CouncilLiveRoleV1,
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

const ROLE_LABELS_V1: Record<CouncilLiveRoleV1, string> = {
  teacher: 'Professor',
  director: 'Diretor',
  observer: 'Acompanha',
};

/** One person of the room: present or not, who they are, voted or not, and the way out. */
function PersonV1({
  person,
  room,
  live,
}: Readonly<{ person: CouncilLiveParticipantV1; room: CouncilLiveRoomV1; live: CouncilLiveV1 }>) {
  const voter = room.ballot === 'open' && person.role !== 'observer';
  return (
    <li className="council-live-person" data-online={person.online || undefined}>
      <span className="council-live-person__dot" aria-hidden="true" />
      <span className="council-live-person__name">
        {person.name}
        <span className="sr-only">{person.online ? ', conectado' : ', sem conexão'}</span>
      </span>
      <span className="council-live-person__role">{ROLE_LABELS_V1[person.role]}</span>
      {voter ? (
        <span className="council-live-person__voted" data-voted={person.voted || undefined}>
          {person.voted ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : null}
          <span className="sr-only">{person.voted ? 'já votou' : 'ainda não votou'}</span>
        </span>
      ) : null}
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
      <p className="council-live-people__caption">
        {present === 1 ? '1 na sala' : `${present} na sala`}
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
  onStart,
}: Readonly<{ room: CouncilLiveRoomV1; live: CouncilLiveV1; onStart: () => void }>) {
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
            <Button variant="primary" isDisabled={live.busy} onPress={onStart}>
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

/** The vote on the phones for the student on screen, as it goes: how many voted and who, the
 * result shown to the phones before everyone voted (someone does not vote), and the director's
 * tie-break awaited. The counts themselves are the Conselho's, beside it. */
export function CouncilLiveBallotV1({
  room,
  busy,
  onReveal,
}: Readonly<{ room: CouncilLiveRoomV1; busy: boolean; onReveal: () => void }>) {
  if (room.ballot !== 'open') return null;
  const { voted, voters, approve, reject, revealed } = room.tally;
  const people = room.participants.filter((person) => person.role !== 'observer');
  const director = room.participants.some((person) => person.role === 'director');
  const tiebreak = revealed && director && approve > 0 && approve === reject;
  return (
    <div className="council-live-ballot">
      <div className="council-live-ballot__progress">
        <meter min={0} max={Math.max(voters, 1)} value={voted} aria-hidden="true" />
        <output aria-live="polite">
          {voted} de {voters} {voters === 1 ? 'votou' : 'votaram'}
        </output>
      </div>
      {revealed || voters === 0 ? null : (
        <Button variant="secondary" isDisabled={busy} onPress={onReveal}>
          <Eye size={16} aria-hidden="true" />
          Mostrar resultado nos celulares
        </Button>
      )}
      {people.length ? (
        <ul className="council-live-ballot__people" aria-label="Quem vota">
          {people.map((person) => (
            <li key={person.id} data-voted={person.voted || undefined}>
              {person.voted ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
              {person.name}
              <span className="sr-only">{person.voted ? ', já votou' : ', ainda não votou'}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {tiebreak ? (
        <p className="council-live-ballot__tie">Aguardando o desempate do diretor</p>
      ) : null}
    </div>
  );
}

const atMostV1 = (value: number) => Math.min(99, Math.max(0, value));

/**
 * What ties the room to the Conselho on screen. The student shown goes to the phones (with the
 * number and attendance of the Ficha and the photo on the card), the vote open on it while the
 * Conselho can decide. The counts go to the Conselho's own `vote` as they change, for the card's
 * own class: the phones' votes added to what was counted by hand (someone without a phone) and
 * to the director's tie-break. Nothing is opened or closed by hand.
 */
export function useLiveCouncilBridgeV1({
  live,
  workspace,
  student,
  situation,
  votable,
  votes,
  onVote,
}: Readonly<{
  live: CouncilLiveV1;
  workspace: RelationalCouncilWorkspaceV3 | null;
  student: RelationalCouncilStudentV3 | null;
  situation: string;
  /** The Conselho can decide on the student now. */
  votable: boolean;
  votes: VotesV1;
  onVote: (
    studentId: number,
    approve: number,
    reject: number,
    at?: { readonly year: number; readonly classId: number },
  ) => void;
}>) {
  const latest = useRef({ live, votes, onVote, workspace });
  latest.current = { live, votes, onVote, workspace };
  const records = useRef(new Map<string, Promise<ReadonlyMap<number, LiveRecordV1>>>());
  /** The counts last recorded of each student (year:class:student → "approve:reject"). */
  const written = useRef(new Map<string, string>());
  const room = live.room;

  // A count that changed in the room (a phone's vote, the tie-break, a teacher removed) is
  // recorded; one the Conselho already has is not.
  useEffect(() => {
    const card = room?.card;
    if (room?.phase !== 'running' || room.ballot !== 'open' || !card) return;
    const { approve, reject } = room.tally;
    const key = `${card.year}:${card.classId}:${card.studentId}`;
    if (written.current.get(key) === `${approve}:${reject}`) return;
    written.current.set(key, `${approve}:${reject}`);
    latest.current.onVote(card.studentId, approve, reject, {
      year: card.year,
      classId: card.classId,
    });
  }, [room]);

  /** The coordinator's + and − on the student on screen: recorded at once and, with the vote open
   * on the phones, kept by the room as counted by hand. */
  const hand = (studentId: number, approve: number, reject: number) => {
    const { live: current, votes: shown, onVote: record, workspace: on } = latest.current;
    record(studentId, approve, reject);
    const open = current.room;
    const card = open?.card;
    if (open?.ballot !== 'open' || card?.studentId !== studentId) return;
    if (card.classId !== on?.classGroup.id) return;
    written.current.set(`${card.year}:${card.classId}:${studentId}`, `${approve}:${reject}`);
    void current.send({
      operation: 'hand',
      hand: {
        approve: atMostV1(open.tally.hand.approve + approve - shown.approve),
        reject: atMostV1(open.tally.hand.reject + reject - shown.reject),
      },
    });
  };
  /** The Conselho cleared a student's votes, or the class's: the room forgets them too. */
  const clear = (classId: number, studentId?: number) => {
    const current = latest.current.live;
    const card = current.room?.card;
    if (!current.room) return;
    if (card?.classId === classId && (studentId === undefined || card.studentId === studentId))
      written.current.set(`${card.year}:${card.classId}:${card.studentId}`, '0:0');
    void current.send({ operation: 'clear', classId, studentId });
  };
  const reveal = () => void latest.current.live.send({ operation: 'reveal' });

  const running = room?.phase === 'running';
  const classId = workspace?.classGroup.id;
  const year = workspace?.context.year;
  const key =
    running && student && classId && year
      ? `${year}:${classId}:${student.id}:${situation}:${votable}`
      : null;
  useEffect(() => {
    if (!key || !student || !workspace) return;
    let cancelled = false;
    const at = workspace.context.year;
    const recordsKey = `${at}:${workspace.classGroup.id}`;
    let classRecords = records.current.get(recordsKey);
    if (!classRecords) {
      classRecords = readClassRecordsV1(at, workspace.classGroup.id, new AbortController().signal);
      records.current.set(recordsKey, classRecords);
    }
    const show = async (photo: string | null) => {
      const record = (await classRecords).get(student.id);
      if (cancelled) return;
      const { live: current, votes: counted } = latest.current;
      const shown = current.room?.card;
      // Another student starts from the Conselho's counts: they are what is recorded.
      if (shown?.studentId !== student.id || shown.classId !== workspace.classGroup.id)
        written.current.set(
          `${at}:${workspace.classGroup.id}:${student.id}`,
          `${counted.approve}:${counted.reject}`,
        );
      await current.send({
        operation: 'show',
        card: liveCardV1({
          student,
          year: at,
          classId: workspace.classGroup.id,
          classLabel: workspace.classGroup.name,
          situation,
          record,
          photo,
        }),
        votable,
        counted: { approve: atMostV1(counted.approve), reject: atMostV1(counted.reject) },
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

  return { hand, clear, reveal };
}
