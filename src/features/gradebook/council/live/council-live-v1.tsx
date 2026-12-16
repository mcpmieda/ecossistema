import './council-live-v1.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertDialog, Button, Card, Chip, Popover, Switch } from '@heroui/react';
import { Check, Eye, Maximize2, Minimize2, QrCode, RotateCcw, Users, X } from 'lucide-react';
import {
  councilLiveFirstNameV1,
  type CouncilLiveParticipantV1,
  type CouncilLiveRoleV1,
  type CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import { qrPathV1, roomLinkV1 } from './council-live-client-v1';
import type { CouncilLiveV1 } from './use-council-live-v1';
import { PersonFaceV1, RoomSceneV1 } from '../../../../council-live/phone/phone-room-v1';
import { outcomeOf } from '../../../../council-live/phone/phone-views-v1';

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

/** One person of the room: present or not, who they are, whether they vote (the coordinator's
 * choice, over the profile chosen on the phone), and the way out. */
function PersonV1({
  person,
  live,
}: Readonly<{ person: CouncilLiveParticipantV1; live: CouncilLiveV1 }>) {
  return (
    <li className="council-live-person" data-online={person.online || undefined}>
      <span className="council-live-person__dot" aria-hidden="true" />
      <span className="council-live-person__name">
        {person.name}
        <span className="sr-only">{person.online ? ', conectado' : ', sem conexão'}</span>
      </span>
      <span className="council-live-person__role">{ROLE_LABELS_V1[person.role]}</span>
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
  if (!people.length) return <p className="council-live-people__empty">Ninguém entrou ainda</p>;
  return (
    <div className="council-live-people">
      <p className="council-live-people__caption">
        <span>{people.length} na sala</span>
        <span aria-hidden="true">Vota</span>
      </p>
      <ul aria-label="Pessoas na sala">
        {people.map((person) => (
          <PersonV1 key={person.id} person={person} live={live} />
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

type CoverPropsV1 = Readonly<{ room: CouncilLiveRoomV1; live: CouncilLiveV1; full: boolean }>;

/** Starts with who came in: the vote shows, not the QR asked for before. */
function startV1(live: CouncilLiveV1) {
  live.setShowingCode(false);
  void live.send({ operation: 'start' });
}

function CoverActionsV1({ room, live, full, onToggle }: CoverPropsV1 & { onToggle: () => void }) {
  const lobby = room.phase === 'lobby';
  return (
    <div className="council-live-full__actions">
      {lobby ? (
        <Button variant="primary" isDisabled={live.busy} onPress={() => startV1(live)}>
          Iniciar com os presentes
        </Button>
      ) : (
        <Button variant="primary" onPress={() => live.setShowingCode(false)}>
          Voltar à votação
        </Button>
      )}
      {full ? (
        <Button variant="secondary" onPress={onToggle}>
          <Minimize2 size={16} aria-hidden="true" />
          Sair da tela cheia
        </Button>
      ) : null}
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
  );
}

/** The screen people join from: the room the phones show drawn over the whole screen, the QR as
 * big as the screen lets it, and who came in with the buttons. */
function CoverV1(props: CoverPropsV1 & { host: Element; onToggle: () => void }) {
  const { room, live, full, host } = props;
  const cover = useRef<HTMLElement>(null);
  const people = useMemo(
    () =>
      room.participants.map((person) => ({
        name: councilLiveFirstNameV1(person.name),
        role: person.role,
        look: person.look,
        chair: person.chair,
        me: false,
      })),
    [room.participants],
  );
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
      <RoomSceneV1 people={people} year={room.year} className="council-live-full__room" />
      <Card className="council-live-full__join">
        <h3 id="council-live-full-title" className="council-live-full__title">
          Entre pelo celular
        </h3>
        <RoomQrV1 code={room.code} />
        <p className="council-live-full__link">
          {location.host}/conselho
          <span
            className="council-live-full__code"
            aria-label={`Código ${[...room.code].join(' ')}`}
          >
            {room.code.slice(0, 3)} {room.code.slice(3)}
          </span>
        </p>
      </Card>
      <Card className="council-live-full__side">
        <PeopleV1 room={room} live={live} />
        {/* Under the people, so a warning coming and going never moves them. */}
        {live.connected ? null : (
          <Chip color="warning" variant="soft" className="self-start">
            <Chip.Label>Reconectando…</Chip.Label>
          </Chip>
        )}
        <RoomFailureV1 live={live} />
        <CoverActionsV1 {...props} />
      </Card>
    </section>,
    host,
  );
}

function ConfirmV1({
  open,
  onOpenChange,
  heading,
  body,
  action,
  onConfirm,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: string;
  body: string;
  action: string;
  onConfirm: () => void;
}>) {
  return (
    <AlertDialog.Backdrop isOpen={open} onOpenChange={onOpenChange}>
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>{heading}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>{body}</AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="secondary" onPress={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onPress={() => {
                onOpenChange(false);
                onConfirm();
              }}
            >
              {action}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** Where the meeting stands, or that the line to the room dropped. */
function RoomStateV1({ room, live }: Readonly<{ room: CouncilLiveRoomV1; live: CouncilLiveV1 }>) {
  if (!live.connected)
    return (
      <Chip color="warning" variant="soft" className="council-meeting__state">
        <Chip.Label>Reconectando…</Chip.Label>
      </Chip>
    );
  const running = room.phase === 'running';
  return (
    <Chip
      color={running ? 'accent' : 'default'}
      variant="soft"
      className="council-meeting__state"
      data-live={running || undefined}
    >
      <Chip.Label>{running ? 'Ao vivo' : 'Aguardando início'}</Chip.Label>
    </Chip>
  );
}

/** The room in the side panel: its state, who is in it, the QR and the full screen, and the way
 * on (start with who came, or end). */
function RoomControlsV1({
  room,
  live,
  full,
  concluded,
  onToggle,
}: Readonly<{
  room: CouncilLiveRoomV1;
  live: CouncilLiveV1;
  full: boolean;
  concluded: boolean;
  onToggle: () => void;
}>) {
  const [ending, setEnding] = useState(false);
  const lobby = room.phase === 'lobby';
  return (
    <>
      <div className="council-meeting__bar">
        <RoomStateV1 room={room} live={live} />
        <Popover>
          <Button size="sm" variant="secondary" className="council-meeting__people">
            <Users size={15} aria-hidden="true" />
            {room.participants.length} na sala
          </Button>
          <Popover.Content className="council-meeting__popover">
            <Popover.Dialog aria-label="Pessoas na sala">
              <PeopleV1 room={room} live={live} />
            </Popover.Dialog>
          </Popover.Content>
        </Popover>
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
      {lobby ? (
        <>
          <Button variant="primary" fullWidth isDisabled={live.busy} onPress={() => startV1(live)}>
            Iniciar com os presentes
          </Button>
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            isDisabled={live.busy}
            onPress={() => void live.send({ operation: 'end' })}
          >
            Cancelar
          </Button>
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

/** Clearing the class's Conselho, asked first. */
function ResetV1({
  classLabel,
  busy,
  onReset,
}: Readonly<{ classLabel: string; busy: boolean; onReset: () => void }>) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        fullWidth
        className="council-meeting__reset"
        isDisabled={busy}
        onPress={() => setAsking(true)}
      >
        <RotateCcw size={15} aria-hidden="true" />
        Zerar turma
      </Button>
      <ConfirmV1
        open={asking}
        onOpenChange={setAsking}
        heading={`Zerar o Conselho do ${classLabel}?`}
        body="Os votos, as decisões e os motivos de todos os alunos da turma serão apagados. Não dá para desfazer."
        action="Zerar"
        onConfirm={onReset}
      />
    </>
  );
}

/** The meeting in the side panel, under the class's counts: starting it (the room for the phones,
 * in full screen), the room while it goes on, and clearing the class. The screen people join from
 * covers the full screen. With every student of the class on screen voted (`concluded`), the way
 * out calls for itself. */
export function CouncilMeetingV1({
  live,
  year,
  reset,
  concluded = false,
  onEnded,
}: Readonly<{
  live: CouncilLiveV1;
  year: number | null;
  reset: { classLabel: string; busy: boolean; onReset: () => void } | null;
  concluded?: boolean;
  /** The room is gone after the vote went on in it (not a lobby cancelled): its summary opens. */
  onEnded?: () => void;
}>) {
  const [full, toggle] = useFullscreenV1();
  const room = live.room;
  const self = useRef<HTMLElement>(null);
  const host = room && (room.phase === 'lobby' || live.showingCode) ? coverHostV1(full) : null;
  const covered = host !== null;
  // Out of the full screen, the QR asked for during the vote is not waiting to come back.
  const wasFull = useRef(full);
  useEffect(() => {
    if (wasFull.current && !full) live.setShowingCode(false);
    wasFull.current = full;
  }, [full, live.setShowingCode]);
  // The vote over (ended or cancelled here, on another screen, or past the room's hours): the
  // full screen opened for it closes with it, and a vote that went on gives its summary.
  const open = room !== null;
  const wasOpen = useRef(open);
  const ran = useRef(false);
  const running = room?.phase === 'running';
  useEffect(() => {
    if (running) ran.current = true;
  }, [running]);
  const ended = useRef(onEnded);
  useEffect(() => {
    ended.current = onEnded;
  });
  useEffect(() => {
    if (wasOpen.current && !open) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      if (ran.current) ended.current?.();
      ran.current = false;
    }
    wasOpen.current = open;
  }, [open]);
  // A control gone with the focus on it (the cover, Zerar turma, the room's buttons when it starts
  // or ends): the focus comes back here, never taken from elsewhere nor on the first render.
  const phase = room?.phase ?? null;
  const hasReset = reset !== null;
  const before = useRef({ phase, hasReset, covered });
  useEffect(() => {
    const was = before.current;
    before.current = { phase, hasReset, covered };
    const uncovered = was.covered && !covered;
    const removed = (was.hasReset && !hasReset) || (was.phase !== null && was.phase !== phase);
    if (uncovered || (removed && document.activeElement === document.body)) self.current?.focus();
  }, [phase, hasReset, covered]);
  return (
    <section ref={self} tabIndex={-1} className="council-meeting" aria-label="Votação">
      {room ? (
        <RoomControlsV1
          room={room}
          live={live}
          full={full}
          concluded={concluded}
          onToggle={toggle}
        />
      ) : (
        <>
          {/* The way out of the full screen stays where it is during the meeting. */}
          {full ? (
            <div className="council-meeting__tools">
              <FullscreenToggleV1 full={full} onToggle={toggle} />
            </div>
          ) : null}
          <Button
            variant="primary"
            fullWidth
            isDisabled={live.busy}
            onPress={() => {
              enterFullscreenV1();
              void live.open(year);
            }}
          >
            Iniciar votação
          </Button>
        </>
      )}
      <RoomFailureV1 live={live} />
      {reset ? <ResetV1 {...reset} /> : null}
      {room && host ? (
        <CoverV1 room={room} live={live} full={full} host={host} onToggle={toggle} />
      ) : null}
    </section>
  );
}

/** The result shown, in its colour, and the director's tie-break when the votes are even. */
function RevealedV1({ room, director }: Readonly<{ room: CouncilLiveRoomV1; director: boolean }>) {
  const { approve, reject, tiebreak } = room.tally;
  const outcome = outcomeOf({ approve, reject }, tiebreak);
  let word = 'Empate';
  if (outcome === 'approved') word = 'Aprovado';
  if (outcome === 'rejected') word = 'Reprovado';
  let tie: string | null = null;
  if (tiebreak) tie = `Desempate do diretor: ${tiebreak === 'approve' ? 'Aprovar' : 'Reprovar'}`;
  else if (!outcome && director) tie = 'Aguardando o desempate do diretor';
  return (
    <span className="council-live-ballot__revealed" data-outcome={outcome ?? undefined}>
      <span className="council-live-ballot__word">
        <strong>{word}</strong>
        <span>
          {approve} a {reject}
        </span>
      </span>
      {tie ? <span className="council-live-ballot__tie">{tie}</span> : null}
    </span>
  );
}

/** The vote for the student on screen: how many voted and who (each of the Centro's votes as
 * "Desconhecido", with its × for one given by mistake), and the result, shown to every screen at
 * once when the coordinator asks for it. `idle`: the student is not voted on, and only the place
 * is kept. */
export function CouncilLiveBallotV1({
  room,
  idle,
  busy,
  onReveal,
  onDrop,
}: Readonly<{
  room: CouncilLiveRoomV1;
  idle?: boolean;
  busy: boolean;
  onReveal: () => void;
  onDrop: (n: number) => void;
}>) {
  if (room.ballot !== 'open') return null;
  const { voted, voters, approve, reject, unknown } = room.tally;
  const people = room.participants.filter((person) => person.votes);
  // Voting or not, the director in the room breaks the tie.
  const director = room.participants.some((person) => person.role === 'director');
  const everyone = voters > 0 && voted >= voters;
  return (
    <div className="council-live-ballot" inert={idle || undefined}>
      <div className="council-live-ballot__progress">
        <output aria-live="polite">
          {voted} de {voters} {voters === 1 ? 'votou' : 'votaram'}
        </output>
        <meter min={0} max={Math.max(voters, 1)} value={voted} aria-hidden="true" />
      </div>
      {people.length || unknown.length ? (
        <ul className="council-live-ballot__people" aria-label="Quem vota">
          {people.map((person) => (
            <li key={person.id}>
              <Chip
                size="sm"
                variant={person.voted ? 'soft' : 'secondary'}
                color={person.voted ? 'success' : 'default'}
              >
                <PersonFaceV1 look={person.look} className="council-live-ballot__face" />
                <Chip.Label>
                  {person.name}
                  <span className="sr-only">
                    {person.voted ? ', já votou' : ', ainda não votou'}
                  </span>
                </Chip.Label>
                {person.voted ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : null}
              </Chip>
            </li>
          ))}
          {unknown.map((vote) => (
            <li key={`u${vote.n}`}>
              <Chip size="sm" variant="soft" color="success">
                <UnknownFaceV1 />
                <Chip.Label>Desconhecido</Chip.Label>
                <button
                  type="button"
                  className="council-live-ballot__drop"
                  aria-label="Apagar este voto de Desconhecido"
                  disabled={busy}
                  onClick={() => onDrop(vote.n)}
                >
                  <X size={13} strokeWidth={3} aria-hidden="true" />
                </button>
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}
      <OutcomeV1
        room={room}
        director={director}
        ready={everyone}
        isDisabled={busy || approve + reject === 0}
        onReveal={onReveal}
      />
    </div>
  );
}

/** A figure without a face of its own, for a vote of the Centro. */
function UnknownFaceV1() {
  return (
    <svg viewBox="0 0 24 24" className="council-live-ballot__face" aria-hidden="true">
      <circle cx="12" cy="8.5" r="5" className="council-live-ballot__unknown" />
      <path d="M3 23 C3 16 7.5 14 12 14 S21 16 21 23 Z" className="council-live-ballot__unknown" />
    </svg>
  );
}

/** The button, and the result in its place once shown: the box stays, so the focus left on the
 * button comes to it and the result is announced. */
function OutcomeV1({
  room,
  director,
  ready,
  isDisabled,
  onReveal,
}: Readonly<{
  room: CouncilLiveRoomV1;
  director: boolean;
  ready: boolean;
  isDisabled: boolean;
  onReveal: () => void;
}>) {
  const revealed = room.tally.revealed;
  const box = useRef<HTMLDivElement>(null);
  const wasRevealed = useRef(revealed);
  useEffect(() => {
    const lost = document.activeElement === document.body;
    if (revealed && !wasRevealed.current && lost) box.current?.focus();
    wasRevealed.current = revealed;
  }, [revealed]);
  return (
    <div ref={box} tabIndex={-1} className="council-live-ballot__outcome">
      <output aria-live="polite">
        {revealed ? <RevealedV1 room={room} director={director} /> : null}
      </output>
      {revealed ? null : (
        <Button
          variant="primary"
          size="lg"
          fullWidth
          className="council-live-ballot__reveal"
          data-ready={ready || undefined}
          isDisabled={isDisabled}
          onPress={onReveal}
        >
          <Eye size={18} aria-hidden="true" />
          Mostrar resultado
        </Button>
      )}
    </div>
  );
}
