import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { countYearV1 } from '../../../src/features/gradebook/shared/year-situations-v1';
import { YearSummaryV1 } from '../../../src/features/gradebook/shared/year-summary-v1';
import { ClassTabsV1 } from '../../../src/shared/ui/class-tabs-v1';
import type { StudentRecordsResponseV1 } from '../../../shared/gradebook-contracts/records/student-records-v1';

// Cenário: o resumo do ano (Desempenho com "Ano", "Toda escola" e o fim do Conselho). Cada aluno
// conta na situação que a Ficha e o Boletim dão a ele; a aprovação é dos que fecharam o ano.

const blank = {
  valueMilli: null,
  state: 'not-recorded' as const,
  level: 'not-classified' as const,
};
const student = (id: number, situation: string) => ({
  id,
  name: `ALUNO SINTETICO ${id}`,
  number: id,
  situation,
  enrollment: null,
  components: [
    {
      offerId: 10,
      subject: 'MATEMATICA',
      terms: [blank, blank, blank],
      termRecoveries: [blank, blank, blank],
      annual: blank,
      recovery: blank,
      result: 'approved-direct' as const,
    },
  ] as [never],
  profile: null,
  frequency: null,
});
const records = (classId: number, situations: readonly string[]): StudentRecordsResponseV1 => ({
  contractVersion: 1,
  state: 'ready',
  year: 2026,
  stamp: '1',
  classGroup: { id: classId, label: `${classId}`, name: `TURMA ${classId}` },
  regime: [
    { maximumMilli: 30000, minimumMilli: 18000 },
    { maximumMilli: 30000, minimumMilli: 18000 },
    { maximumMilli: 40000, minimumMilli: 24000 },
  ],
  schoolDays: 200,
  students: situations.map((situation, index) => student(classId * 100 + index + 1, situation)),
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('countYearV1', () => {
  it('puts each student in one situation of its group, the rare ones only when someone has them', () => {
    const counts = countYearV1([
      'APROVADO DIRETO',
      'APROVADO DIRETO',
      'APROVADO PELO CONSELHO',
      'REPROVADO PELO REGIMENTO',
      'REPROVADO POR NÃO COMPARECIMENTO',
      'EM RECUPERAÇÃO',
      'TRANSFERIDO',
      'ESTAVA NO 6B',
      'SITUAÇÃO NOVA',
    ]);
    expect(counts.total).toBe(9);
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
    expect(group('open').total).toBe(1);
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
  it('reads every class asked for and leads with the approval of those with a final result', async () => {
    const fetcher = vi.fn(async (_url: string, init?: RequestInit) => {
      const { classId } = JSON.parse(String(init?.body)) as { classId: number };
      return Response.json(
        classId === 1
          ? records(1, ['APROVADO DIRETO', 'APROVADO PELA RECUPERAÇÃO', 'REPROVADO POR FALTA'])
          : records(2, ['APROVADO DIRETO', 'EM RECUPERAÇÃO', 'DESISTENTE']),
      );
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
    expect(fetcher).toHaveBeenCalledTimes(2);
    // 3 approved of the 4 who closed the year; the open one and the one who left do not count.
    expect(within(summary).getByText('75%')).toBeTruthy();
    expect(within(summary).getByText('3 de 4 com resultado final')).toBeTruthy();
    const approved = within(summary).getByRole('region', { name: 'Aprovados' });
    expect(approved.textContent).toContain('Direto2');
    expect(approved.textContent).toContain('Pela recuperação1');
    expect(within(summary).getByRole('img').getAttribute('aria-label')).toBe(
      'Aprovados: 3 alunos; Reprovados: 1 aluno; Em aberto: 1 aluno; Outras situações: 1 aluno',
    );
  });

  it('says when a class could not be read and reads it again on request', async () => {
    let failing = true;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        failing
          ? new Response(null, { status: 503 })
          : Response.json(records(3, ['APROVADO DIRETO'])),
      ),
    );
    render(<YearSummaryV1 heading="Conselho encerrado" scope="3" year={2026} classIds={[3]} />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('A turma não pôde ser lida.');
    // Nothing of another scope stands in for the class that failed.
    expect(screen.getByText('Nenhum resultado final ainda')).toBeTruthy();
    failing = false;
    fireEvent.click(within(alert).getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(screen.getByText('1 de 1 com resultado final')).toBeTruthy());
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
