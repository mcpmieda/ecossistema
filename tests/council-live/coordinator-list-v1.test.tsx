// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import {
  CouncilLiveBallotV1,
  CouncilMeetingV1,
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
};
const tally = (changes: Partial<CouncilLiveRoomV1['tally']>) => ({
  ...room,
  tally: { ...room.tally, ...changes },
});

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
  render(<CouncilMeetingV1 live={live} year={2026} reset={null} />);
  expect(screen.getByText('Ao vivo')).toBeTruthy();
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
  render(<CouncilMeetingV1 live={live} year={2026} reset={null} />);
  expect(screen.queryByRole('button', { name: 'Zerar turma' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar votação' }));
  expect(open).toHaveBeenCalledWith(2026);
});

it('keeps the reveal off until there is a vote, and calls for it once everyone voted', async () => {
  const onReveal = vi.fn();
  const { rerender } = render(
    <CouncilLiveBallotV1 room={room} busy={false} onReveal={onReveal} onDrop={() => {}} />,
  );
  const reveal = () => screen.getByRole('button', { name: 'Mostrar resultado' });
  expect(reveal().hasAttribute('disabled')).toBe(true);
  // A vote given on the Centro is enough, before every phone voted.
  rerender(
    <CouncilLiveBallotV1
      room={tally({ approve: 1, voted: 1, voters: 2, unknown: [{ n: 1, choice: 'approve' }] })}
      busy={false}
      onReveal={onReveal}
      onDrop={() => {}}
    />,
  );
  expect(reveal().hasAttribute('disabled')).toBe(false);
  expect(reveal().hasAttribute('data-ready')).toBe(false);
  rerender(
    <CouncilLiveBallotV1
      room={tally({ approve: 2, voted: 1 })}
      busy={false}
      onReveal={onReveal}
      onDrop={() => {}}
    />,
  );
  expect(reveal().hasAttribute('data-ready')).toBe(true);
  await userEvent.click(reveal());
  expect(onReveal).toHaveBeenCalledOnce();
});

it('lists each vote of the Centro as Desconhecido, with an X that takes that one away', async () => {
  const onDrop = vi.fn();
  render(
    <CouncilLiveBallotV1
      room={tally({
        approve: 1,
        reject: 1,
        voted: 2,
        voters: 3,
        unknown: [
          { n: 1, choice: 'approve' },
          { n: 2, choice: 'reject' },
        ],
      })}
      busy={false}
      onReveal={() => {}}
      onDrop={onDrop}
    />,
  );
  expect(screen.getByText('2 de 3 votaram')).toBeTruthy();
  const people = screen.getByRole('list', { name: 'Quem vota' });
  expect(within(people).getAllByText('Desconhecido')).toHaveLength(2);
  await userEvent.click(
    within(people).getAllByRole('button', { name: 'Apagar este voto de Desconhecido' })[1]!,
  );
  expect(onDrop).toHaveBeenCalledWith(2);
});

it('shows the result in the button’s place once revealed', () => {
  const { rerender } = render(
    <CouncilLiveBallotV1
      room={tally({ approve: 3, reject: 1, voted: 1, revealed: true })}
      busy={false}
      onReveal={() => {}}
      onDrop={() => {}}
    />,
  );
  expect(screen.queryByRole('button', { name: 'Mostrar resultado' })).toBeNull();
  expect(screen.getByText('Aprovado')).toBeTruthy();
  expect(screen.getByText('3 a 1')).toBeTruthy();
  // Even, with the director in the room: the tie waits for the tie-break.
  const even = tally({ approve: 1, reject: 1, voted: 1, revealed: true });
  rerender(<CouncilLiveBallotV1 room={even} busy={false} onReveal={() => {}} onDrop={() => {}} />);
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(screen.getByText('Aguardando o desempate do diretor')).toBeTruthy();
  rerender(
    <CouncilLiveBallotV1
      room={{ ...even, tally: { ...even.tally, reject: 2, tiebreak: 'reject' } }}
      busy={false}
      onReveal={() => {}}
      onDrop={() => {}}
    />,
  );
  expect(screen.getByText('Reprovado')).toBeTruthy();
  expect(screen.getByText('Desempate do diretor: Reprovar')).toBeTruthy();
});

it('keeps the director who does not vote out of who votes, and awaits nobody without one', () => {
  const even = tally({ approve: 1, reject: 1, revealed: true });
  const { rerender } = render(
    <CouncilLiveBallotV1 room={even} busy={false} onReveal={() => {}} onDrop={() => {}} />,
  );
  expect(screen.getByText('Aguardando o desempate do diretor')).toBeTruthy();
  expect(screen.getByRole('list', { name: 'Quem vota' }).textContent).not.toContain('Diretor');
  rerender(
    <CouncilLiveBallotV1
      room={{ ...even, participants: [even.participants[0]!] }}
      busy={false}
      onReveal={() => {}}
      onDrop={() => {}}
    />,
  );
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(screen.queryByText('Aguardando o desempate do diretor')).toBeNull();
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
  const { container, rerender } = render(<CouncilMeetingV1 live={live} year={2026} reset={null} />);
  const cover = screen.getByRole('region', { name: 'Entre pelo celular' });
  expect(cover.parentElement).toBe(document.body);
  expect(container.hasAttribute('inert')).toBe(true);
  expect(within(cover).getByRole('button', { name: 'Iniciar com os presentes' })).toBeTruthy();
  // The room ended: the cover goes and the page is reachable again.
  rerender(<CouncilMeetingV1 live={{ ...live, room: null }} year={2026} reset={null} />);
  expect(screen.queryByRole('region', { name: 'Entre pelo celular' })).toBeNull();
  expect(container.hasAttribute('inert')).toBe(false);
});

it('keeps the focus left on the reveal button in the result’s box', async () => {
  const voted = tally({ approve: 1, voted: 1 });
  const { rerender } = render(
    <CouncilLiveBallotV1 room={voted} busy={false} onReveal={() => {}} onDrop={() => {}} />,
  );
  screen.getByRole('button', { name: 'Mostrar resultado' }).focus();
  rerender(
    <CouncilLiveBallotV1
      room={{ ...voted, tally: { ...voted.tally, revealed: true } }}
      busy={false}
      onReveal={() => {}}
      onDrop={() => {}}
    />,
  );
  const box = document.activeElement!;
  expect(box.className).toBe('council-live-ballot__outcome');
  expect(within(box as HTMLElement).getByRole('status').textContent).toContain('Aprovado');
});

it('brings the focus back to the meeting when Zerar turma or the room’s buttons go away', () => {
  const live = {
    room,
    busy: false,
    connected: true,
    failure: null,
    showingCode: false,
    setShowingCode: vi.fn(),
    send: vi.fn(async () => null),
    open: vi.fn(async () => null),
  } as unknown as CouncilLiveV1;
  const reset = { classLabel: '6º A', busy: false, onReset: () => {} };
  const { rerender } = render(<CouncilMeetingV1 live={live} year={2026} reset={reset} />);
  const meeting = screen.getByRole('region', { name: 'Votação' });
  // Nothing taken on the first render.
  expect(document.activeElement).toBe(document.body);
  screen.getByRole('button', { name: 'Zerar turma' }).focus();
  rerender(<CouncilMeetingV1 live={live} year={2026} reset={null} />);
  expect(document.activeElement).toBe(meeting);
  screen.getByRole('button', { name: 'Encerrar votação' }).focus();
  rerender(<CouncilMeetingV1 live={{ ...live, room: null }} year={2026} reset={null} />);
  expect(document.activeElement).toBe(meeting);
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
    render(<CouncilMeetingV1 live={live} year={2026} reset={null} />);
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
