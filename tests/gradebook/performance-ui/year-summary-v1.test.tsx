import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  countYearV1,
  prefetchYearSituationsV1,
} from '../../../src/features/gradebook/shared/year-situations-v1';
import { YearSummaryV1 } from '../../../src/features/gradebook/shared/year-summary-v1';
import { ClassTabsV1 } from '../../../src/shared/ui/class-tabs-v1';
import { notifyLiveChangeV1 } from '../../../src/shared/live-data/live-refresh-v1';

// Cenário: o resumo do ano (Desempenho com "Ano", "Toda escola" e o fim do Conselho). Cada aluno
// conta na situação que a Ficha e o Boletim dão a ele; a aprovação é sobre todos os alunos, em
// qualquer situação. Só a relação da turma (quem são os alunos e a situação de cada um) é lida, e
// uma turma já lida aparece na hora.

/** The server: the roster of each class given (its students' situations) and the data's stamps,
 * the sheets' and the gradebook's (the rosters'). */
function serverV1(classes: Record<number, readonly string[] | null>, stamp = '1', grades = stamp) {
  return vi.fn(async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { classId?: number; operation?: string };
    if (body.operation === 'stamp')
      return Response.json({ contractVersion: 1, state: 'stamp', stamp, grades });
    const situations = classes[body.classId!];
    if (body.operation !== 'roster' || !situations) return new Response(null, { status: 503 });
    return Response.json({
      contractVersion: 1,
      state: 'roster',
      year: 2026,
      stamp: grades,
      classGroup: { id: body.classId, label: `T${body.classId}`, name: `TURMA ${body.classId}` },
      students: situations.map((situation, index) => ({
        id: index + 1,
        name: `ALUNO SINTETICO ${index + 1}`,
        situation,
      })),
    });
  });
}
const asked = (fetcher: ReturnType<typeof serverV1>, operation: string) =>
  fetcher.mock.calls.filter(([, init]) => String(init?.body).includes(`"${operation}"`)).length;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('countYearV1', () => {
  it('leaves out of the approval those who left, the assisted and the like; a special student passes', () => {
    const counts = countYearV1([
      'APROVADO DIRETO',
      'APROVADO',
      'REPROVADO POR FALTA',
      'EM RECUPERAÇÃO',
      'EM CURSO',
      'TRANSFERIDO',
      'DESISTENTE',
      'ASSISTIDO',
      'ESTAVA NO 6B',
    ]);
    expect(counts).toMatchObject({ total: 9, approved: 2, failed: 1, counted: 5 });
    expect(counts.groups.find((group) => group.id === 'approved')?.items.at(-1)).toEqual({
      label: 'Aluno especial',
      count: 1,
    });
  });

  it('puts each student in one situation of its group, the rare ones only when someone has them', () => {
    const counts = countYearV1([
      'APROVADO DIRETO',
      'APROVADO DIRETO',
      'APROVADO PELO CONSELHO',
      'REPROVADO PELO REGIMENTO',
      'REPROVADO POR NÃO COMPARECIMENTO',
      'EM RECUPERAÇÃO',
      'AGUARDANDO CONSELHO',
      'TRANSFERIDO',
      'ESTAVA NO 6B',
      'SITUAÇÃO NOVA',
    ]);
    expect(counts.total).toBe(10);
    expect(counts.approved).toBe(3);
    expect(counts.failed).toBe(2);
    const group = (id: string) => counts.groups.find((item) => item.id === id)!;
    expect(group('approved').items).toEqual([
      { label: 'Direto', count: 2 },
      { label: 'Pela recuperação', count: 0 },
      { label: 'Pelo Conselho', count: 1 },
    ]);
    expect(group('failed').items.map((item) => item.label)).toEqual([
      'Após a recuperação',
      'Pelo Conselho',
      'Pelo regimento',
      'Por falta',
      'Por não comparecimento',
    ]);
    expect(group('open')).toMatchObject({
      total: 2,
      items: [
        { label: 'Em recuperação', count: 1 },
        { label: 'Aguardando Conselho', count: 1 },
        { label: 'Em curso', count: 0 },
      ],
    });
    // Moved from another class and a situation nobody named: still counted, never lost.
    expect(group('other').items).toEqual([
      { label: 'Transferidos', count: 1 },
      { label: 'Desistentes', count: 0 },
      { label: 'Remanejados', count: 1 },
      { label: 'Outras', count: 1 },
    ]);
    expect(counts.groups.reduce((sum, item) => sum + item.total, 0)).toBe(counts.total);
  });
});

describe('YearSummaryV1', () => {
  it('reads only the roster of every class asked for and leads with the approval of all', async () => {
    const fetcher = serverV1({
      1: ['APROVADO DIRETO', 'APROVADO PELA RECUPERAÇÃO', 'REPROVADO POR FALTA'],
      2: ['APROVADO DIRETO', 'EM RECUPERAÇÃO', 'DESISTENTE'],
    });
    vi.stubGlobal('fetch', fetcher);
    render(
      <YearSummaryV1
        heading="Resumo do ano letivo"
        scope="Toda a escola"
        year={2026}
        classIds={[1, 2]}
      />,
    );
    const summary = await screen.findByRole('region', { name: 'Resumo do ano letivo' });
    await waitFor(() =>
      expect(within(summary).getByText('Toda a escola · 2 turmas · 6 alunos')).toBeTruthy(),
    );
    expect(asked(fetcher, 'roster')).toBe(2);
    // 3 approved of 5: the open one counts until it is decided; the one who left does not.
    expect(within(summary).getByText('60%', { selector: '.year-summary__rate' })).toBeTruthy();
    expect(within(summary).getByText('3 de 5 alunos')).toBeTruthy();
    // The groups' shares are of the same base; the others, outside it, have none.
    const share = (name: string) =>
      within(summary).getByRole('region', { name }).querySelector('.year-summary__group-figures')
        ?.textContent;
    expect(share('Aprovados')).toBe('360%');
    expect(share('Em aberto')).toBe('120%');
    expect(share('Outras situações')).toBe('1');
    const approved = within(summary).getByRole('region', { name: 'Aprovados' });
    expect(approved.textContent).toContain('Direto2');
    expect(approved.textContent).toContain('Pela recuperação1');
    expect(within(summary).getByRole('img').getAttribute('aria-label')).toBe(
      'Aprovados: 3 alunos; Reprovados: 1 aluno; Em aberto: 1 aluno; Outras situações: 1 aluno',
    );
  });

  it('shows a class read before at once, and reads it again only when the data changed', async () => {
    const first = serverV1({ 4: ['APROVADO DIRETO', 'EM RECUPERAÇÃO'] }, '7');
    vi.stubGlobal('fetch', first);
    const { unmount } = render(
      <YearSummaryV1 heading="Resumo do ano letivo" scope="4" year={2026} classIds={[4]} />,
    );
    await waitFor(() => expect(screen.getByText('1 de 2 alunos')).toBeTruthy());
    unmount();
    // The same data: on screen at once, no class read again, only the stamp asked.
    const same = serverV1({ 4: ['APROVADO DIRETO', 'APROVADO DIRETO'] }, '7');
    vi.stubGlobal('fetch', same);
    const again = render(
      <YearSummaryV1 heading="Resumo do ano letivo" scope="4" year={2026} classIds={[4]} />,
    );
    expect(screen.getByText('1 de 2 alunos')).toBeTruthy();
    expect(
      screen.getByRole('region', { name: 'Resumo do ano letivo' }).getAttribute('aria-busy'),
    ).toBe('false');
    await waitFor(() => expect(asked(same, 'stamp')).toBe(1));
    expect(asked(same, 'roster')).toBe(0);
    again.unmount();
    // The data changed: the old numbers first, then the new ones in place.
    const changed = serverV1({ 4: ['APROVADO DIRETO', 'APROVADO DIRETO'] }, '8');
    vi.stubGlobal('fetch', changed);
    render(<YearSummaryV1 heading="Resumo do ano letivo" scope="4" year={2026} classIds={[4]} />);
    expect(screen.getByText('1 de 2 alunos')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('2 de 2 alunos')).toBeTruthy());
  });

  it('reads no class again when only the attendance changed (a day of diaries arriving)', async () => {
    const first = serverV1({ 9: ['APROVADO DIRETO', 'EM RECUPERAÇÃO'] }, '20', '12');
    vi.stubGlobal('fetch', first);
    const opened = render(
      <YearSummaryV1 heading="Resumo do ano letivo" scope="9" year={2026} classIds={[9]} />,
    );
    await waitFor(() => expect(screen.getByText('1 de 2 alunos')).toBeTruthy());
    opened.unmount();
    // The sheets' stamp moved (the diaries); the gradebook's, the rosters', did not.
    const diaries = serverV1({ 9: ['APROVADO DIRETO', 'APROVADO DIRETO'] }, '31', '12');
    vi.stubGlobal('fetch', diaries);
    render(<YearSummaryV1 heading="Resumo do ano letivo" scope="9" year={2026} classIds={[9]} />);
    await waitFor(() => expect(asked(diaries, 'stamp')).toBe(1));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(asked(diaries, 'roster')).toBe(0);
    expect(screen.getByText('1 de 2 alunos')).toBeTruthy();
  });

  it('reads a class again after this browser changed the Banco, with the same stamp', async () => {
    const fetcher = serverV1({ 8: ['APROVADO DIRETO', 'EM RECUPERAÇÃO'] }, '5');
    vi.stubGlobal('fetch', fetcher);
    const first = render(
      <YearSummaryV1 heading="Resumo do ano letivo" scope="8" year={2026} classIds={[8]} />,
    );
    await waitFor(() => expect(screen.getByText('1 de 2 alunos')).toBeTruthy());
    first.unmount();
    // A decision of the Conselho just recorded: the stamp only tells it seconds later.
    notifyLiveChangeV1('gradebook', { broadcast: false });
    render(<YearSummaryV1 heading="Resumo do ano letivo" scope="8" year={2026} classIds={[8]} />);
    // What the memory had stays on screen, whole, while the class is read again.
    expect(screen.getByText('1 de 2 alunos')).toBeTruthy();
    await waitFor(() => expect(asked(fetcher, 'roster')).toBe(2));
    await waitFor(() => expect(screen.getByText('1 de 2 alunos')).toBeTruthy());
    // Another change with the summary on screen: read again when the person comes back.
    notifyLiveChangeV1('gradebook', { broadcast: false });
    window.dispatchEvent(new Event('focus'));
    await waitFor(() => expect(asked(fetcher, 'roster')).toBe(3), { timeout: 4_000 });
  });

  it('opens the whole school with its numbers once its classes were read ahead', async () => {
    const fetcher = serverV1({ 5: ['APROVADO DIRETO'], 6: ['REPROVADO POR FALTA'] }, '3');
    vi.stubGlobal('fetch', fetcher);
    prefetchYearSituationsV1(2026, [5, 6]);
    await waitFor(() => expect(asked(fetcher, 'roster')).toBe(2));
    await new Promise((resolve) => setTimeout(resolve, 0));
    render(
      <YearSummaryV1
        heading="Resumo do ano letivo"
        scope="Toda a escola"
        year={2026}
        classIds={[5, 6]}
      />,
    );
    expect(screen.getByText('1 de 2 alunos')).toBeTruthy();
    expect(screen.getByText('Toda a escola · 2 turmas · 2 alunos')).toBeTruthy();
    expect(asked(fetcher, 'roster')).toBe(2);
  });

  it('says when a class could not be read and reads it again on request', async () => {
    let failing = true;
    const fetcher = serverV1({ 3: ['APROVADO DIRETO'] });
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) =>
        failing ? new Response(null, { status: 503 }) : fetcher(url, init),
      ),
    );
    render(<YearSummaryV1 heading="Conselho encerrado" scope="3" year={2026} classIds={[3]} />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('A turma não pôde ser lida.');
    // Nothing of another scope stands in for the class that failed.
    expect(screen.getByText('—', { selector: '.year-summary__rate' })).toBeTruthy();
    failing = false;
    fireEvent.click(within(alert).getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(screen.getByText('1 de 1 aluno')).toBeTruthy());
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('ClassTabsV1', () => {
  it('puts "Toda escola" after the classes when asked, and chooses it as every class', () => {
    const onChange = vi.fn();
    render(
      <ClassTabsV1
        items={[
          { id: 1, label: '6A' },
          { id: 2, label: '6B' },
        ]}
        selectedId={1}
        allLabel="Toda escola"
        allLast
        onChange={onChange}
      />,
    );
    const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent);
    expect(tabs).toEqual(['6A', '6B', 'Toda escola']);
    fireEvent.click(screen.getByRole('tab', { name: 'Toda escola' }));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
