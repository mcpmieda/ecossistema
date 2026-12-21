// @vitest-environment jsdom
import type { ComponentProps } from 'react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import {
  CouncilLiveBallotV1,
  CouncilMeetingV1,
  repeatedPeopleV1,
  type CouncilResetsV1,
} from '../../src/features/gradebook/council/live/council-live-v1';
import type { CouncilLiveV1 } from '../../src/features/gradebook/council/live/use-council-live-v1';
import type { CouncilLiveRoomV1 } from '../../shared/gradebook-contracts/council/council-live-v1';

afterEach(cleanup);

const person = (
  id: string,
  name: string,
  role: 'teacher' | 'director',
  votes = true,
  voted = true,
) => ({ id, name, role, look: Number(id.slice(1)), chair: null, online: true, votes, voted });
const room: CouncilLiveRoomV1 = {
  code: 'ABC234',
  revision: 1,
  phase: 'running',
  year: 2026,
  participants: [
    person('p1', 'Mariana Souza', 'teacher'),
    person('p2', 'Diretor Teste', 'director', false),
  ],
  card: null,
  ballot: 'open',
  tally: {
    approve: 0,
    reject: 0,
    voted: 0,
    voters: 1,
    unknown: [],
    tiebreak: null,
    revealed: false,
  },
  cleared: null,
};
const tally = (changes: Partial<CouncilLiveRoomV1['tally']>) => ({
  ...room,
  tally: { ...room.tally, ...changes },
});

/** The card of the vote: by phone, with the manual votes hidden, unless a test says otherwise. */
const ballot = (
  of: CouncilLiveRoomV1,
  changes: Partial<ComponentProps<typeof CouncilLiveBallotV1>> = {},
) => (
  <CouncilLiveBallotV1
    room={of}
    phones
    manual={false}
    notice={null}
    steps={null}
    waiting={false}
    busy={false}
    onReveal={() => {}}
    onVote={() => {}}
    onDrop={() => {}}
    onRemove={() => {}}
    {...changes}
  >
    {null}
  </CouncilLiveBallotV1>
);
const side = (name: 'Aprovar' | 'Reprovar') => screen.getByRole('group', { name });

it('lists who is in the room in a popover, with a switch for who votes sent to the room', async () => {
  const send = vi.fn(async () => null);
  const live = {
    room,
    busy: true,
    connected: true,
    failure: null,
    showingCode: false,
    setShowingCode: vi.fn(),
    send,
  } as unknown as CouncilLiveV1;
  render(
    <CouncilMeetingV1 onShow={vi.fn()} focusEye={false} live={live} year={2026} resets={null} />,
  );
  // The room's state is the page's, at its top left: not in the side panel.
  expect(screen.queryByText('Ao vivo')).toBeNull();
  // The room's code is only on the screen people join from.
  expect(screen.queryByText(/ABC/u)).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: '2 na sala' }));
  const list = await screen.findByRole('dialog', { name: 'Pessoas na sala' });
  const teacher = within(list).getByRole('switch', { name: 'Mariana Souza vota' });
  const director = within(list).getByRole('switch', { name: 'Diretor Teste vota' });
  expect((teacher as HTMLInputElement).checked).toBe(true);
  expect((director as HTMLInputElement).checked).toBe(false);
  // While the room answers another command, the switch still takes a choice.
  await userEvent.click(teacher);
  expect(send).toHaveBeenCalledWith({ operation: 'voter', participantId: 'p1', votes: false });
});

it('starts the vote from the panel and shows nothing of a room before', async () => {
  const open = vi.fn(async () => null);
  const live = {
    room: null,
    busy: false,
    connected: true,
    failure: null,
    showingCode: false,
    setShowingCode: vi.fn(),
    open,
  } as unknown as CouncilLiveV1;
  render(
    <CouncilMeetingV1 onShow={vi.fn()} focusEye={false} live={live} year={2026} resets={null} />,
  );
  expect(screen.queryByRole('button', { name: 'Zerar turma' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Abrir votação' }));
  expect(open).toHaveBeenCalledWith(2026);
});

it('keeps the reveal off until there is a vote, and calls for it once everyone voted', async () => {
  const onReveal = vi.fn();
  const { rerender } = render(ballot(room, { onReveal }));
  const reveal = () => screen.getByRole('button', { name: 'Mostrar resultado' });
  expect(reveal().hasAttribute('disabled')).toBe(true);
  // A vote given on the Centro is enough, before every phone voted.
  const one = tally({ approve: 1, voted: 1, voters: 2, unknown: [{ n: 1, choice: 'approve' }] });
  rerender(ballot(one, { onReveal }));
  expect(reveal().hasAttribute('disabled')).toBe(false);
  expect(reveal().hasAttribute('data-ready')).toBe(false);
  rerender(ballot(tally({ approve: 2, voted: 1 }), { onReveal }));
  expect(reveal().hasAttribute('data-ready')).toBe(true);
  await userEvent.click(reveal());
  expect(onReveal).toHaveBeenCalledOnce();
});

it('asks before showing the result while someone has not voted', async () => {
  const onReveal = vi.fn();
  render(ballot(tally({ approve: 1, voted: 1, voters: 2 }), { onReveal }));
  const press = () => userEvent.click(screen.getByRole('button', { name: 'Mostrar resultado' }));
  const asked = () =>
    screen.findByRole('alertdialog', { name: 'Mostrar o resultado sem todos terem votado?' });
  await press();
  await userEvent.click(within(await asked()).getByRole('button', { name: 'Cancelar' }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  expect(onReveal).not.toHaveBeenCalled();
  await press();
  await userEvent.click(within(await asked()).getByRole('button', { name: 'Mostrar' }));
  expect(onReveal).toHaveBeenCalledOnce();
});

it('takes someone who votes out of the room from their figure, once "sim" is typed', async () => {
  const onRemove = vi.fn();
  render(ballot(tally({ voted: 1 }), { onRemove }));
  await userEvent.click(screen.getByRole('button', { name: 'Tirar Mariana Souza da reunião' }));
  const asked = await screen.findByRole('alertdialog', {
    name: 'Tirar Mariana Souza da reunião?',
  });
  const remove = within(asked).getByRole('button', { name: 'Tirar' });
  expect(remove.hasAttribute('disabled')).toBe(true);
  await userEvent.type(within(asked).getByRole('textbox'), 'si{Enter}');
  expect(onRemove).not.toHaveBeenCalled();
  await userEvent.type(within(asked).getByRole('textbox'), 'm{Enter}');
  expect(onRemove).toHaveBeenCalledExactlyOnceWith('p1');
});

it('says how many are missing and who, and keeps the manual votes out of sight until asked for', () => {
  const waiting = {
    ...tally({ approve: 1, voted: 1, voters: 2 }),
    participants: [...room.participants, person('p3', 'Carlos Dias', 'teacher', true, false)],
  };
  const { rerender } = render(ballot(waiting));
  expect(screen.getByText('Falta 1 voto')).toBeTruthy();
  expect(screen.getByText('Carlos Dias', { selector: 'p > span' })).toBeTruthy();
  expect(screen.queryByRole('group', { name: 'Aprovar' })).toBeNull();
  // Asked for: each side has the Centro's own votes only, never what the phones voted.
  rerender(ballot(waiting, { manual: true }));
  expect(within(side('Aprovar')).getByRole('status').textContent).toBe('0');
  expect(screen.getByText('1 de 2 votou')).toBeTruthy();
  expect(within(side('Reprovar')).getAllByRole('button')).toHaveLength(2);
});

it('adds and takes back the manual votes of each side', async () => {
  const onVote = vi.fn();
  const onDrop = vi.fn();
  const one = tally({ approve: 2, voted: 2, voters: 3, unknown: [{ n: 1, choice: 'approve' }] });
  const { rerender } = render(ballot(one, { manual: true, onVote, onDrop }));
  expect(within(side('Aprovar')).getByRole('status').textContent).toBe('1');
  const people = screen.getByRole('list', { name: 'Quem vota' });
  expect(within(people).getAllByText('Manual')).toHaveLength(1);
  await userEvent.click(screen.getByRole('button', { name: 'Um voto manual para reprovar' }));
  expect(onVote).toHaveBeenCalledWith('reject');
  await userEvent.click(screen.getByRole('button', { name: 'Tirar um voto manual de aprovar' }));
  expect(onDrop).toHaveBeenCalledWith('approve');
  // Nothing given on the other side: nothing to take back, the focus staying where it is.
  const drop = screen.getByRole('button', { name: 'Tirar um voto manual de reprovar' });
  expect(drop.getAttribute('aria-disabled')).toBe('true');
  await userEvent.click(drop);
  expect(onDrop).toHaveBeenCalledOnce();
  // The room has not taken the student yet: a vote now would be lost, so none is taken.
  rerender(ballot(one, { manual: true, waiting: true, onVote, onDrop }));
  for (const add of ['aprovar', 'reprovar'])
    expect(
      screen.getByRole('button', { name: `Um voto manual para ${add}` }).hasAttribute('disabled'),
    ).toBe(true);
});

it('shows the result in the button’s place once revealed, with the votes of each side', () => {
  const { rerender } = render(ballot(tally({ approve: 3, reject: 1, voted: 1, revealed: true })));
  expect(screen.queryByRole('button', { name: 'Mostrar resultado' })).toBeNull();
  expect(screen.getByText('Aprovado')).toBeTruthy();
  expect(within(side('Aprovar')).getByRole('status').textContent).toBe('3');
  expect(within(side('Reprovar')).getByRole('status').textContent).toBe('1');
  expect(side('Aprovar').hasAttribute('data-winner')).toBe(true);
  // Even, with the director in the room: the tie waits for the tie-break.
  const even = tally({ approve: 1, reject: 1, voted: 1, revealed: true });
  rerender(ballot(even));
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(screen.getByText('Aguardando o desempate do diretor')).toBeTruthy();
  rerender(ballot({ ...even, tally: { ...even.tally, reject: 2, tiebreak: 'reject' } }));
  expect(screen.getByText('Reprovado')).toBeTruthy();
  expect(screen.getByText('Desempate do diretor: Reprovar')).toBeTruthy();
});

it('keeps the director who does not vote out of who votes, and awaits nobody without one', () => {
  const even = tally({ approve: 1, reject: 1, revealed: true });
  const { rerender } = render(ballot(even));
  expect(screen.getByText('Aguardando o desempate do diretor')).toBeTruthy();
  expect(screen.getByRole('list', { name: 'Quem vota' }).textContent).not.toContain('Diretor');
  rerender(ballot({ ...even, participants: [even.participants[0]!] }));
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(screen.queryByText('Aguardando o desempate do diretor')).toBeNull();
});

it('goes to the student before and after, also from one nobody votes on', async () => {
  const next = vi.fn();
  const { rerender } = render(ballot(room, { steps: { previous: null, next } }));
  expect(screen.getByRole('button', { name: 'Aluno anterior' }).hasAttribute('disabled')).toBe(
    true,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Próximo aluno' }));
  expect(next).toHaveBeenCalledOnce();
  const notice = { title: 'Para conhecimento', detail: 'O motivo.' };
  rerender(ballot(room, { steps: { previous: null, next }, notice }));
  expect(screen.getByText('O motivo.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Mostrar resultado' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Próximo aluno' }));
  expect(next).toHaveBeenCalledTimes(2);
  // The last student: the focus left on the button turned off goes to the other one.
  screen.getByRole('button', { name: 'Próximo aluno' }).focus();
  rerender(ballot(room, { steps: { previous: next, next: null }, notice }));
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Aluno anterior' }));
  // A class of one student has nowhere to go.
  rerender(ballot(room));
  expect(screen.queryByRole('button', { name: 'Próximo aluno' })).toBeNull();
});

it('without a full screen, covers the page with the QR and keeps what is under it out of reach', () => {
  // jsdom has no Fullscreen API, as iPhone Safari: the cover goes over the page.
  const lobby = { ...room, phase: 'lobby' as const };
  const live = {
    room: lobby,
    busy: false,
    connected: true,
    failure: null,
    showingCode: false,
    setShowingCode: vi.fn(),
    send: vi.fn(async () => null),
  } as unknown as CouncilLiveV1;
  const { container, rerender } = render(
    <CouncilMeetingV1 onShow={vi.fn()} focusEye={false} live={live} year={2026} resets={null} />,
  );
  const cover = screen.getByRole('region', { name: 'Entre pelo celular' });
  expect(cover.parentElement).toBe(document.body);
  expect(container.hasAttribute('inert')).toBe(true);
  expect(within(cover).getByRole('button', { name: 'Iniciar com os presentes' })).toBeTruthy();
  // The room ended: the cover goes and the page is reachable again.
  rerender(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={{ ...live, room: null }}
      year={2026}
      resets={null}
    />,
  );
  expect(screen.queryByRole('region', { name: 'Entre pelo celular' })).toBeNull();
  expect(container.hasAttribute('inert')).toBe(false);
});

it('keeps the focus left on the reveal button in the result’s box', () => {
  const voted = tally({ approve: 1, voted: 1 });
  const { rerender } = render(ballot(voted));
  screen.getByRole('button', { name: 'Mostrar resultado' }).focus();
  rerender(ballot({ ...voted, tally: { ...voted.tally, revealed: true } }));
  const box = document.activeElement!;
  expect(box.className).toBe('council-live-score__outcome');
  expect(within(box as HTMLElement).getByRole('status').textContent).toContain('Aprovado');
});

const RESETS: CouncilResetsV1 = {
  year: 2026,
  classLabel: '6A',
  busy: false,
  onClass: () => {},
  onSchool: () => {},
};
const running = {
  room,
  busy: false,
  connected: true,
  failure: null,
  showingCode: false,
  setShowingCode: vi.fn(),
  send: vi.fn(async () => null),
  open: vi.fn(async () => null),
} as unknown as CouncilLiveV1;

it('brings the focus back to the meeting when a clearing is turned off or the room’s buttons go away', () => {
  const { rerender } = render(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={running}
      year={2026}
      resets={RESETS}
    />,
  );
  const meeting = screen.getByRole('region', { name: 'Votação' });
  // Nothing taken on the first render.
  expect(document.activeElement).toBe(document.body);
  const clear = screen.getByRole('button', { name: 'Zerar turma' });
  clear.focus();
  rerender(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={running}
      year={2026}
      resets={{ ...RESETS, onClass: null }}
    />,
  );
  // Nothing left to clear: the button stays, turned off.
  expect(clear.isConnected && clear.hasAttribute('disabled')).toBe(true);
  expect(document.activeElement).toBe(meeting);
  // Something to clear again: the page stays where the person is.
  meeting.blur();
  rerender(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={running}
      year={2026}
      resets={RESETS}
    />,
  );
  expect(document.activeElement).toBe(document.body);
  screen.getByRole('button', { name: 'Encerrar votação' }).focus();
  rerender(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={{ ...running, room: null }}
      year={2026}
      resets={null}
    />,
  );
  expect(document.activeElement).toBe(meeting);
});

it('clears the whole school only once its phrase is typed', async () => {
  const onClass = vi.fn();
  const onSchool = vi.fn();
  render(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={running}
      year={2026}
      resets={{ ...RESETS, onClass, onSchool }}
    />,
  );
  const ask = async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Zerar escola' }));
    return screen.findByRole('alertdialog');
  };
  let dialog = await ask();
  const confirm = () => within(dialog).getByRole('button', { name: 'Zerar escola' });
  const phrase = () => within(dialog).getByRole('textbox');
  expect(confirm().hasAttribute('disabled')).toBe(true);
  await userEvent.type(phrase(), 'zerar turma');
  expect(confirm().hasAttribute('disabled')).toBe(true);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  expect(onSchool).not.toHaveBeenCalled();
  // Asked again, the phrase starts empty.
  dialog = await ask();
  expect((phrase() as HTMLInputElement).value).toBe('');
  await userEvent.type(phrase(), 'zerar escola');
  await userEvent.click(confirm());
  expect(onSchool).toHaveBeenCalledOnce();
  expect(onClass).not.toHaveBeenCalled();
});

it('offers the manual votes beside the phones’, and only then', async () => {
  const toggleManual = vi.fn();
  const live = { ...running, phones: true, manual: false, toggleManual };
  const { rerender } = render(
    <CouncilMeetingV1 onShow={vi.fn()} focusEye={false} live={live} year={2026} resets={null} />,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Votação manual' }));
  expect(toggleManual).toHaveBeenCalledOnce();
  rerender(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={{ ...live, manual: true }}
      year={2026}
      resets={null}
    />,
  );
  expect(screen.getByRole('button', { name: 'Ocultar manual' })).toBeTruthy();
  // Nobody votes by phone: the manual votes are always there, and the button has nothing to do.
  rerender(
    <CouncilMeetingV1
      onShow={vi.fn()}
      focusEye={false}
      live={{ ...live, phones: false, manual: true }}
      year={2026}
      resets={null}
    />,
  );
  expect(screen.getByRole('button', { name: 'Votação manual' }).hasAttribute('disabled')).toBe(
    true,
  );
});

it('in the lobby out of the full screen, the QR asks for nothing the start would keep up', async () => {
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
  try {
    const setShowingCode = vi.fn();
    const send = vi.fn(async () => null);
    const live = {
      room: { ...room, phase: 'lobby' as const },
      busy: false,
      connected: true,
      failure: null,
      showingCode: false,
      setShowingCode,
      send,
    } as unknown as CouncilLiveV1;
    render(
      <CouncilMeetingV1 onShow={vi.fn()} focusEye={false} live={live} year={2026} resets={null} />,
    );
    // Out of the full screen there is no cover: the lobby's buttons are in the panel.
    expect(screen.queryByRole('region', { name: 'Entre pelo celular' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar o QR' }));
    expect(setShowingCode).not.toHaveBeenCalledWith(true);
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar com os presentes' }));
    expect(setShowingCode).toHaveBeenLastCalledWith(false);
    expect(send).toHaveBeenCalledWith({ operation: 'start' });
  } finally {
    Reflect.deleteProperty(document, 'fullscreenEnabled');
  }
});

it('asks before cancelling a room people are in already, and cancels an empty one at once', async () => {
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
  try {
    const send = vi.fn(async () => null);
    const liveOf = (participants: CouncilLiveRoomV1['participants']) =>
      ({
        room: { ...room, phase: 'lobby' as const, participants },
        busy: false,
        connected: true,
        failure: null,
        showingCode: false,
        setShowingCode: vi.fn(),
        send,
      }) as unknown as CouncilLiveV1;
    const meeting = (live: CouncilLiveV1) => (
      <CouncilMeetingV1 onShow={vi.fn()} focusEye={false} live={live} year={2026} resets={null} />
    );
    const { rerender } = render(meeting(liveOf(room.participants)));
    // A tap by mistake with the teachers in: the room stays.
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    let asked = await screen.findByRole('alertdialog', { name: 'Cancelar a reunião?' });
    await userEvent.click(within(asked).getByRole('button', { name: 'Manter' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(send).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    asked = await screen.findByRole('alertdialog', { name: 'Cancelar a reunião?' });
    await userEvent.click(within(asked).getByRole('button', { name: 'Cancelar reunião' }));
    expect(send).toHaveBeenCalledWith({ operation: 'end' });
    // Nobody in yet: nothing to ask.
    send.mockClear();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    rerender(meeting(liveOf([])));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(send).toHaveBeenCalledWith({ operation: 'end' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
  } finally {
    Reflect.deleteProperty(document, 'fullscreenEnabled');
  }
});

it('marks the people whose name someone else in the room has too, accents, case and spaces aside', () => {
  const people = [
    person('p1', 'Ana Lima', 'teacher'),
    person('p2', 'ána  lima', 'teacher'),
    person('p3', 'Ana Lima Souza', 'teacher'),
    person('p4', 'Bia Rocha', 'director'),
  ];
  expect([...repeatedPeopleV1(people)]).toEqual(['p1', 'p2']);
  expect(repeatedPeopleV1(people.slice(2)).size).toBe(0);
});
