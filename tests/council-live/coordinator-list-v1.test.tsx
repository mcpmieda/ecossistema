// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import {
  CouncilLiveBallotV1,
  CouncilLiveCodeV1,
} from '../../src/features/gradebook/council/live/council-live-v1';
import type { CouncilLiveV1 } from '../../src/features/gradebook/council/live/use-council-live-v1';
import type { CouncilLiveRoomV1 } from '../../shared/gradebook-contracts/council/council-live-v1';

afterEach(cleanup);

const person = (id: string, name: string, role: 'teacher' | 'director', votes = true) => ({
  id,
  name,
  role,
  online: true,
  votes,
  voted: true,
});
const room: CouncilLiveRoomV1 = {
  code: 'ABC234',
  revision: 1,
  phase: 'lobby',
  year: 2026,
  participants: [
    person('p1', 'PROFESSORA SINTETICA', 'teacher'),
    person('p2', 'DIRETOR SINTETICO', 'director', false),
  ],
  card: null,
  ballot: 'idle',
  tally: {
    approve: 1,
    reject: 1,
    voted: 2,
    voters: 2,
    hand: { approve: 0, reject: 1 },
    tiebreak: null,
    revealed: true,
  },
};

it('says who votes with a switch for each person, sent to the room', async () => {
  const send = vi.fn(async () => null);
  const live = {
    room,
    busy: true,
    connected: true,
    failure: false,
    send,
  } as unknown as CouncilLiveV1;
  render(<CouncilLiveCodeV1 room={room} live={live} onStart={() => {}} />);
  const teacher = screen.getByRole('switch', { name: 'PROFESSORA SINTETICA vota' });
  const director = screen.getByRole('switch', { name: 'DIRETOR SINTETICO vota' });
  expect((teacher as HTMLInputElement).checked).toBe(true);
  expect((director as HTMLInputElement).checked).toBe(false);
  // While the room answers another command, the switch still takes a choice.
  await userEvent.click(teacher);
  expect(send).toHaveBeenCalledWith({ operation: 'voter', participantId: 'p1', votes: false });
});

it('awaits no tie-break from a director who does not vote', () => {
  render(
    <CouncilLiveBallotV1 room={{ ...room, ballot: 'open' }} busy={false} onReveal={() => {}} />,
  );
  expect(screen.queryByText('Aguardando o desempate do diretor')).toBeNull();
  expect(screen.getByRole('list', { name: 'Quem vota' }).textContent).not.toContain('DIRETOR');
});
