// @vitest-environment jsdom
import { invented } from './invented-school';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type {
  ClassRecoveriesV1,
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
} from '../../shared/teachers/portal-v1';
import { Answers, WithAnswers } from '../../src/teachers/home/answered';
import { Recoveries } from '../../src/teachers/home/recoveries';
import { Saving } from '../../src/teachers/home/saving';
import { StuckGrades } from '../../src/teachers/home/stuck';
import { useNotebook } from '../../src/teachers/home/notebook';
import { useGrades } from '../../src/teachers/home/use-grades';
import { openSchool, SCHOOL } from '../../src/teachers/school';

const student = (id: string, number: number, name: string) => ({ id, number, name });
let isAway = false;
const LIST: ClassRecoveriesV1 = [
  {
    ...student('1001', 1, 'ALANA BARRETO PRADO'),
    terms: [{ grade: 18 }, { grade: 10, recovery: null }, { grade: 20.5, recovery: null }],
    total: 48.5,
    after: null,
    result: 'to-come',
  },
  {
    ...student('1002', 2, 'BRENO BARRETO LIMA'),
    terms: [{ grade: 3 }, { grade: 5 }, { grade: 6 }],
    total: 14,
    after: null,
    result: 'regiment',
  },
];
const sent: TeachersPortalChangeV1[] = [];
const answer = vi.fn((): TeachersPortalAnswerV1 | null => null);
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  // The students' photos are asked for too, a moment after the page is drawn.
  if (!String(address).includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') {
    if (isAway) throw new TypeError('offline');
    return Response.json(String(address).includes('recuperacao=1') ? LIST : []);
  }
  sent.push(JSON.parse(String(options.body)) as TeachersPortalChangeV1);
  const said = answer();
  if (!said) throw new TypeError('offline');
  return Response.json(said, { status: said.state === 'refused' ? 409 : 200 });
});

/** The recoveries of the first class, kept and sent as the portal does. */
function Page() {
  const { recoveries, askRecoveries, forgetRecoveries, setRecovery, answers, decide } = useGrades(
    () => undefined,
    useNotebook(),
  );
  const group = SCHOOL.classes[0]!;
  return (
    <Answers value={answers}>
      <Recoveries
        group={group}
        students={recoveries[group.id]}
        phone={false}
        saving={<WithAnswers read={(now) => now}>{(now) => <Saving state={now} />}</WithAnswers>}
        onAsk={() => void askRecoveries(group.id)}
        onAgain={() => forgetRecoveries(group.id)}
        onSet={(student, term, mark) => setRecovery(group.id, student, term, mark)}
        onHistory={() => undefined}
      />
      <WithAnswers read={({ stuck }) => stuck}>
        {(stuck) => <StuckGrades items={stuck} nameOf={({ part }) => part} onDecide={decide} />}
      </WithAnswers>
    </Answers>
  );
}
const open = async (state: 'open' | 'closed' = 'open') => {
  const school = invented();
  openSchool({
    ...school,
    terms: school.terms.map((term) => ({ ...term, state: 'closed' as const })),
    recovery: { closesOn: '2027-12-10', state },
  });
  render(<Page />);
  await screen.findByText('Alana Barreto Prado');
};
const lineOf = (name: string) => screen.getByText(name).closest('tr')!;
const fields = (name: string) => within(lineOf(name)).queryAllByRole<HTMLInputElement>('textbox');
const type = (field: HTMLInputElement, value: string) =>
  act(async () => {
    fireEvent.change(field, { target: { value } });
    fireEvent.blur(field);
  });
const isSent = (many = 1) => vi.waitFor(() => expect(sent).toHaveLength(many), 5000);
const says = (text: string) =>
  vi.waitFor(
    () =>
      expect(screen.getAllByRole('status').map(({ textContent }) => textContent)).toContain(text),
    5000,
  );

beforeEach(() => {
  isAway = false;
  sent.length = 0;
  localStorage.clear();
  answer.mockReset();
});
afterEach(cleanup);

it('has a field only where the student recovers, and none for who the regimento failed', async () => {
  await open();
  expect(fields('Alana Barreto Prado')).toHaveLength(2);
  expect(fields('Breno Barreto Lima')).toHaveLength(0);
  expect(lineOf('Breno Barreto Lima').textContent).toContain('Regimento');
});

it('saves each one as it is left, and shows how the year ends', async () => {
  await open();
  const passed = { ...LIST[0]!, after: 66.5, result: 'passed' as const };
  answer.mockReturnValueOnce({
    state: 'saved',
    recoveries: {
      students: [
        {
          ...passed,
          terms: [{ grade: 18 }, { grade: 10, recovery: 24 }, { grade: 20.5, recovery: 24.5 }],
        },
      ],
      conflicts: [],
    },
  });
  await type(fields('Alana Barreto Prado')[0]!, '24');
  await isSent();
  await says('Salvo');
  expect(sent).toEqual([
    { operation: 'recoveries', id: '1', marks: [{ student: '1001', term: 2, from: null, to: 24 }] },
  ]);
  expect(lineOf('Alana Barreto Prado').textContent).toMatch(/66,5.*Passou/u);
  expect(fields('Alana Barreto Prado').map(({ value }) => value)).toEqual(['24,0', '24,5']);
});

it('asks for them again, by itself or when told to, after they could not be read', async () => {
  isAway = true;
  const open = () => render(<Page />);
  open();
  await screen.findByText(/não deu para ler a recuperação/u);
  isAway = false;
  await act(
    async () => void fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' })),
  );
  expect(await screen.findByText('Alana Barreto Prado')).toBeTruthy();
});

it('gives an N/C back when what was typed over it is not a grade', async () => {
  LIST[0]!.terms[1]!.recovery = 'NC';
  await open();
  answer.mockReturnValue({ state: 'saved', recoveries: { students: LIST, conflicts: [] } });
  const own = () => fields('Alana Barreto Prado')[0]!;
  expect(own().value).toBe('N/C');
  fireEvent.focus(own());
  // The most is 30,0.
  fireEvent.change(own(), { target: { value: '4' } });
  await act(async () => void fireEvent.change(own(), { target: { value: '40' } }));
  await act(async () => void fireEvent.blur(own()));
  expect(screen.queryByRole('button', { name: 'Marcar N/C' })).toBeNull();
  await says('Salvo');
  for (const change of sent) expect(change).not.toMatchObject({ marks: [{ to: 4 }] });
  LIST[0]!.terms[1]!.recovery = null;
});

it('asks before a student missed it, and marks what is still blank', async () => {
  await open();
  answer.mockReturnValueOnce({ state: 'saved', recoveries: { students: LIST, conflicts: [] } });
  fireEvent.click(screen.getByRole('button', { name: 'Faltou' }));
  expect(sent).toEqual([]);
  await act(
    async () => void fireEvent.click(await screen.findByRole('button', { name: 'Marcar N/C' })),
  );
  await isSent();
  expect(sent[0]).toMatchObject({
    marks: [
      { student: '1001', term: 2, from: null, to: 'NC' },
      { student: '1001', term: 3, from: null, to: 'NC' },
    ],
  });
});

it('stays on the page and on the device while there is no internet', async () => {
  await open();
  await type(fields('Alana Barreto Prado')[0]!, '24');
  await says('Sem conexão: 1 nota espera');
  expect(fields('Alana Barreto Prado')[0]!.value).toBe('24,0');
  cleanup();
  await open();
  expect(fields('Alana Barreto Prado')[0]!.value).toBe('24,0');
});

it('asks the teacher about the one the school did not take, and says why', async () => {
  await open();
  answer.mockReturnValueOnce({ state: 'refused', reason: 'closed' });
  await type(fields('Alana Barreto Prado')[0]!, '24');
  await vi.waitFor(() => expect(screen.getByText(/prazo já fechou/u)).toBeTruthy(), 5000);
  expect(fields('Alana Barreto Prado')[0]!.value).toBe('');
  // The question is only answered once it has stood there.
  await act(() => new Promise((done) => setTimeout(done, 550)));
  fireEvent.click(screen.getByRole('button', { name: 'Deixar sem nota' }));
  expect(screen.queryByText(/prazo já fechou/u)).toBeNull();
});

it('is only read after its own last day', async () => {
  await open('closed');
  expect(fields('Alana Barreto Prado').every(({ readOnly }) => readOnly)).toBe(true);
  expect(screen.queryByRole('button', { name: 'Faltou' })).toBeNull();
});
