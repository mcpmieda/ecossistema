import './council-live-v1.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertDialog, Button, Card, Chip, Switch } from '@heroui/react';
import { Check, Eye, Maximize2, Minimize2, QrCode, Smartphone, X } from 'lucide-react';
import {
  councilLiveFirstNameV1,
  type CouncilLiveParticipantV1,
  type CouncilLiveRoleV1,
  type CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import { qrPathV1, roomLinkV1 } from './council-live-client-v1';
import { useGradebookYear } from '../../../../platform/gradebook-year-context';
import type { CouncilLiveV1 } from './use-council-live-v1';
import { RoomSceneV1 } from '../../../../council-live/phone/phone-room-v1';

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
  const year = useGradebookYear()?.year ?? null;
  return (
    <div className="council-live-start">
      <Button variant="secondary" isDisabled={live.busy} onPress={() => void live.open(year)}>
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
  vice: 'Vice-diretor',
  coordinator: 'Coordenador',
  observer: 'Acompanha',
};

/** The room did not answer a command. */
function RoomFailureV1({ live }: Readonly<{ live: CouncilLiveV1 }>) {
  if (!live.failure) return null;
  return (
    <p className="council-live-start__failure" role="alert">
      A sala não respondeu. Tente de novo.
    </p>
  );
}

/** One person of the room: present or not, who they are, whether they vote (the coordinator's
 * choice, over the profile chosen on the phone), and the way out (who voted shows with the vote,
 * beside the student). */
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
  const present = people.length;
  return (
    <div className="council-live-people">
      <p className="council-live-people__caption">
        <span>{present === 1 ? '1 na sala' : `${present} na sala`}</span>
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

type CodePropsV1 = Readonly<{ room: CouncilLiveRoomV1; live: CouncilLiveV1; onStart: () => void }>;

function TitleV1() {
  return (
    <h3 id="council-live-code-title" className="council-live-code__title">
      Entre pelo celular
    </h3>
  );
}

function LinkV1({ code }: Readonly<{ code: string }>) {
  return (
    <p className="council-live-code__link">
      {location.host}/conselho
      <span className="council-live-code__code" aria-label={`Código ${[...code].join(' ')}`}>
        {code.slice(0, 3)} {code.slice(3)}
      </span>
    </p>
  );
}

function ActionsV1({ room, live, onStart }: CodePropsV1) {
  const lobby = room.phase === 'lobby';
  return (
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
  );
}

/** The full screen while people join: the room the phones show drawn over the whole screen, the
 * QR as big as the screen lets it, and who came in with the buttons. */
function FullCodeV1({ room, live, onStart, page }: CodePropsV1 & Readonly<{ page: Element }>) {
  const cover = useRef<HTMLElement>(null);
  const people = useMemo(
    () =>
      room.participants.map((person) => ({
        name: councilLiveFirstNameV1(person.name),
        role: person.role,
        look: person.look,
        me: false,
      })),
    [room.participants],
  );
  // The page under it may have been scrolled: the cover starts at its top. The focus, left on a
  // button now gone, comes to the cover.
  useEffect(() => {
    page.scrollTo(0, 0);
    cover.current?.focus();
  }, [page]);
  return (
    <section
      ref={cover}
      tabIndex={-1}
      className="council-live-full"
      aria-labelledby="council-live-code-title"
    >
      <RoomSceneV1 people={people} year={room.year} className="council-live-full__room" />
      <Card className="council-live-full__join">
        <TitleV1 />
        <RoomQrV1 code={room.code} />
        <LinkV1 code={room.code} />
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
        <ActionsV1 room={room} live={live} onStart={onStart} />
      </Card>
    </section>
  );
}

/** The screen people join from: the QR, the link and the code, and who came in. */
export function CouncilLiveCodeV1(props: CodePropsV1) {
  const { room, live } = props;
  const [full] = useFullscreenV1();
  const screen = useRef<HTMLElement>(null);
  // Back from the full screen, the focus (left on its cover) comes to this screen.
  const wasFull = useRef(full);
  useEffect(() => {
    if (wasFull.current && !full) screen.current?.focus();
    wasFull.current = full;
  }, [full]);
  const page = full ? document.fullscreenElement : null;
  if (page) return createPortal(<FullCodeV1 {...props} page={page} />, page);
  return (
    <section
      ref={screen}
      tabIndex={-1}
      className="council-live-code"
      aria-labelledby="council-live-code-title"
    >
      <RoomQrV1 code={room.code} />
      <div className="council-live-code__side">
        <TitleV1 />
        <LinkV1 code={room.code} />
        <PeopleV1 room={room} live={live} />
        <ActionsV1 {...props} />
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
      <RoomFailureV1 live={live} />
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
 * tie-break. The counts themselves are the Conselho's, beside it. */
export function CouncilLiveBallotV1({
  room,
  busy,
  onReveal,
}: Readonly<{ room: CouncilLiveRoomV1; busy: boolean; onReveal: () => void }>) {
  if (room.ballot !== 'open') return null;
  const { voted, voters, approve, reject, revealed, tiebreak } = room.tally;
  const people = room.participants.filter((person) => person.votes);
  const director = people.some((person) => person.role === 'director');
  const awaited = revealed && director && !tiebreak && approve > 0 && approve === reject;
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
      {awaited ? (
        <p className="council-live-ballot__tie">Aguardando o desempate do diretor</p>
      ) : null}
      {tiebreak ? (
        <p className="council-live-ballot__tie">
          Desempate do diretor: {tiebreak === 'approve' ? 'Aprovar' : 'Reprovar'}
        </p>
      ) : null}
    </div>
  );
}
