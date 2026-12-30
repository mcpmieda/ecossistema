// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { StudentPortalWorkspaceV1 } from '../../../../src/features/student-portal/workspace/student-workspace-v1';
import { gradesFixtureV1, score } from '../grades/fixtures-v1';

beforeEach(() => {
  window.history.replaceState(null, '', window.location.href);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
});

function renderWorkspace() {
  const data = gradesFixtureV1(false);
  render(<StudentPortalWorkspaceV1 data={data} />);
  return data;
}

describe('student portal grade workspace', () => {
  it('opens a discipline from Boletim without repeating the trimester after its title', async () => {
    const data = renderWorkspace();
    const user = userEvent.setup();
    const navigation = screen.getByRole('tablist', { name: 'Áreas do Portal do Aluno' });
    const first = [...data.subjects].sort((a, b) => a.order - b.order)[0]!;
    const option = screen.getByRole('option', { name: new RegExp(first.label, 'u') });

    expect(within(option).queryByText('1º Trimestre')).toBeNull();
    await user.click(option);

    expect(
      within(navigation).getByRole('tab', { name: 'Disciplina' }).getAttribute('aria-selected'),
    ).toBe('true');
    expect(screen.getByRole('heading', { name: first.label })).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
    // The trimester mark is shown once, heading the partials card.
    expect(screen.getAllByText('Sua nota do 1º trimestre')).toHaveLength(1);
    expect(screen.getByText('Não foi muito bem')).toBeTruthy();
    // Only an official result earns a chip beside the title; this subject has none yet.
    expect(screen.queryByText('Resultado oficial:', { exact: false })).toBeNull();
  });

  it('labels discipline partials with the granular Não fez / Tirou zero rule', async () => {
    const data = gradesFixtureV1(true);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    first.periods.find((p) => p.period === 'T1')!.partials![1] = {
      assessmentId: 900002,
      label: 'AV2 SYNTHETIC',
      notDone: true,
      mark: { kind: 'absent' },
    };
    render(<StudentPortalWorkspaceV1 data={data} />);
    await userEvent
      .setup()
      .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));

    const partials = screen.getByRole('list', { name: 'Avaliações publicadas' });
    // Under the activity and beside it, the repeated tag hidden from a screen reader.
    expect(within(partials).getAllByText('Não fez')).toHaveLength(2);
    expect(
      within(partials)
        .getAllByText('Não fez')
        .filter((tag) => !tag.closest('[aria-hidden="true"]')),
    ).toHaveLength(1);
    expect(within(partials).getAllByText('Tirou zero')).toHaveLength(2);
    expect(
      within(partials)
        .getAllByText('Tirou zero')
        .filter((tag) => !tag.closest('[aria-hidden="true"]')),
    ).toHaveLength(1);
    // Missing evidence stays neutral; it is never promoted to Não fez.
    expect(within(partials).getByLabelText('Ainda não lançado')).toBeTruthy();
  });

  it('reads Brilhante in the trimester head from 90% exactly, the same rule as the seal', async () => {
    for (const [value, brilliant] of [
      [27, true],
      [26.99, false],
    ] as const) {
      const data = gradesFixtureV1(false);
      const first = data.subjects.find((subject) => subject.order === 1)!;
      first.periods.find((p) => p.period === 'T1')!.final = score(value, 30, true);
      render(<StudentPortalWorkspaceV1 data={data} />);
      await userEvent
        .setup()
        .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
      const head = document.querySelector('.pa-score-head')!;
      expect(head.classList.contains('pa-score-head--brilliant')).toBe(brilliant);
      expect(head.querySelector('.pa-score-head-status')?.textContent).toContain(
        brilliant ? 'Brilhante' : 'Excelente',
      );
      cleanup();
      window.history.replaceState(null, '', window.location.href);
    }
  });

  it('tags each activity in four bands around the server minimum', async () => {
    const data = gradesFixtureV1(true);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    const partials = first.periods.find((p) => p.period === 'T1')!.partials!;
    partials[1] = {
      assessmentId: 900002,
      label: 'AV2 SYNTHETIC',
      notDone: true,
      mark: { kind: 'absent' },
    };
    partials[6] = {
      assessmentId: 900009,
      label: 'Atividade abaixo',
      mark: { kind: 'score', value: 0.5, maximum: 2, meetsMinimum: false },
    };
    const band = (
      id: number,
      label: string,
      value: number,
      maximum: number,
      meetsMinimum: boolean,
    ) => ({
      assessmentId: id,
      label,
      mark: { kind: 'score' as const, value, maximum, meetsMinimum },
    });
    partials.push(
      band(900101, 'Faixa 40', 0.8, 2, false), // exactly 40%: Não foi muito bem
      band(900102, 'Faixa 79', 3.95, 5, true), // 79%: Foi bem
      band(900103, 'Faixa 80', 4, 5, true), // exactly 80%: Excelente
    );
    render(<StudentPortalWorkspaceV1 data={data} />);
    await userEvent
      .setup()
      .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));

    const rows = within(screen.getByRole('list', { name: 'Avaliações publicadas' })).getAllByRole(
      'listitem',
    );
    const tag = (label: string) =>
      rows.find((item) => within(item).queryByText(label))!.querySelector('.pa-partial-feedback')
        ?.textContent ?? null;
    expect(tag('Atividade abaixo')).toBe('Precisa melhorar'); // 25%
    expect(tag('Faixa 40')).toBe('Não foi muito bem');
    expect(tag('Faixa 79')).toBe('Foi bem');
    expect(tag('Faixa 80')).toBe('Excelente');
    expect(tag('I AVALIAÇÃO')).toBe('Tirou zero');
    expect(tag('AV2 SYNTHETIC')).toBe('Não fez');
    expect(tag('Atividade 3')).toBeNull(); // no maximum → no classification
    expect(tag('Atividade 2')).toBeNull(); // not yet recorded
  });

  it('marks a taken parallel exam as a second chance, and a pending one not at all', async () => {
    const data = gradesFixtureV1(true);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    const partials = first.periods.find((p) => p.period === 'T1')!.partials!;
    partials.push(
      {
        assessmentId: 900201,
        label: 'PARALELA FEITA',
        parallel: true,
        mark: { kind: 'score', value: 7, maximum: 13.5, meetsMinimum: false },
      },
      {
        assessmentId: 900202,
        label: 'PARALELA PENDENTE',
        parallel: true,
        mark: { kind: 'absent' },
      },
    );
    render(<StudentPortalWorkspaceV1 data={data} />);
    await userEvent
      .setup()
      .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));

    const rows = within(screen.getByRole('list', { name: 'Avaliações publicadas' })).getAllByRole(
      'listitem',
    );
    const row = (label: string) => rows.find((item) => within(item).queryByText(label))!;
    expect(within(row('PARALELA FEITA')).getByText('Foi uma segunda chance')).toBeTruthy();
    expect(within(row('PARALELA PENDENTE')).queryByText('Foi uma segunda chance')).toBeNull();
  });

  it('drags a discipline between its trimesters, as in the Boletim, never on a tab bar or a vertical scroll', async () => {
    const data = gradesFixtureV1(false);
    const [first] = [...data.subjects].sort((a, b) => a.order - b.order) as [
      (typeof data.subjects)[number],
    ];
    render(<StudentPortalWorkspaceV1 data={data} />);
    await userEvent
      .setup()
      .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    // The content follows the finger (touchmove) and the move completes on release.
    const swipe = (target: Element, from: [number, number], to: [number, number]) => {
      fireEvent.touchStart(target, { touches: [{ clientX: from[0], clientY: from[1] }] });
      fireEvent.touchMove(target, { touches: [{ clientX: to[0], clientY: to[1] }] });
      fireEvent.touchEnd(target, { changedTouches: [{ clientX: to[0], clientY: to[1] }] });
    };
    const heading = () =>
      screen.getByRole('heading', { level: 2, name: /Disciplina sintética/u }).textContent;

    // Right from the first trimester: nothing before it, no wrap.
    swipe(screen.getByText('Sua nota do 1º trimestre'), [100, 300], [260, 305]);
    expect(screen.getByText('Sua nota do 1º trimestre')).toBeTruthy();
    // Mostly vertical: a scroll, not a swipe.
    swipe(screen.getByText('Sua nota do 1º trimestre'), [260, 200], [150, 420]);
    expect(screen.getByText('Sua nota do 1º trimestre')).toBeTruthy();
    // On the subject bar, which scrolls sideways itself.
    swipe(screen.getByRole('tablist', { name: 'Trocar disciplina' }), [260, 150], [100, 150]);
    expect(screen.getByText('Sua nota do 1º trimestre')).toBeTruthy();

    // The next trimester waits beside this one, inert; dragging uncovers it, and letting go hides it.
    const card = screen.getByText('Sua nota do 1º trimestre');
    const track = card.closest('.pa-swipe-track')!;
    expect(track.querySelector('.pa-swipe-peek--next')?.hasAttribute('inert')).toBe(true);
    fireEvent.touchStart(card, { touches: [{ clientX: 260, clientY: 300 }] });
    fireEvent.touchMove(card, { touches: [{ clientX: 180, clientY: 302 }] });
    expect(track.getAttribute('data-peek')).toBe('next');
    fireEvent.touchCancel(card);
    expect(track.hasAttribute('data-peek')).toBe(false);

    // The discipline stays; only the trimester changes, and back.
    swipe(screen.getByText('Sua nota do 1º trimestre'), [260, 300], [100, 305]);
    expect(heading()).toBe(first.label);
    // The fixture's discipline goes from the 1º trimester straight to the 3º.
    expect(screen.getByText('Sua nota do 3º trimestre')).toBeTruthy();
    swipe(screen.getByText('Sua nota do 3º trimestre'), [100, 300], [260, 305]);
    expect(heading()).toBe(first.label);
    expect(screen.getByText('Sua nota do 1º trimestre')).toBeTruthy();
  });

  it('drags the Boletim between trimesters without opening the subject under the finger', () => {
    // The tap after a release is swallowed for 60 ms on the event clock. A loaded test machine may
    // take longer between two fireEvent calls than a phone between release and tap (#1530 T6).
    vi.useFakeTimers({ toFake: ['Date', 'performance'] });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const data = gradesFixtureV1(false);
    for (const subject of data.subjects)
      subject.periods = [
        { period: 'T1', final: { kind: 'score', value: 20, maximum: 30, meetsMinimum: true } },
        { period: 'T2', final: { kind: 'score', value: 21, maximum: 30, meetsMinimum: true } },
      ];
    render(<StudentPortalWorkspaceV1 data={data} />);
    const selectedPeriod = () =>
      within(screen.getByRole('tablist', { name: 'Período das notas' }))
        .getAllByRole('tab')
        .find((tab) => tab.getAttribute('aria-selected') === 'true')!.textContent;
    const row = () => screen.getAllByRole('option')[0]!;
    const drag = (from: number, to: number) => {
      fireEvent.touchStart(row(), { touches: [{ clientX: from, clientY: 300 }] });
      fireEvent.touchMove(row(), { touches: [{ clientX: to, clientY: 302 }] });
      fireEvent.touchEnd(row(), { changedTouches: [{ clientX: to, clientY: 302 }] });
      // The browser's tap that follows the release is swallowed: the Boletim stays open.
      fireEvent.click(row());
    };
    expect(selectedPeriod()).toContain('1º Trimestre');
    drag(260, 100);
    expect(selectedPeriod()).toContain('2º Trimestre');
    expect(screen.getByRole('tablist', { name: 'Período das notas' })).toBeTruthy();
    // Past the last trimester the list only gives a little and comes back.
    drag(260, 100);
    expect(selectedPeriod()).toContain('2º Trimestre');
    drag(100, 260);
    expect(selectedPeriod()).toContain('1º Trimestre');
  });

  it("a new tap right after a drag opens the discipline: only the drag's own tap is swallowed", async () => {
    const data = gradesFixtureV1(false);
    for (const subject of data.subjects)
      subject.periods = [
        { period: 'T1', final: { kind: 'score', value: 20, maximum: 30, meetsMinimum: true } },
        { period: 'T2', final: { kind: 'score', value: 21, maximum: 30, meetsMinimum: true } },
      ];
    render(<StudentPortalWorkspaceV1 data={data} />);
    const row = () => screen.getAllByRole('option')[0]!;
    fireEvent.touchStart(row(), { touches: [{ clientX: 260, clientY: 300 }] });
    fireEvent.touchMove(row(), { touches: [{ clientX: 100, clientY: 302 }] });
    fireEvent.touchEnd(row(), { changedTouches: [{ clientX: 100, clientY: 302 }] });
    // Past the moment the drag ended, a tap is a new one.
    await new Promise((resolve) => setTimeout(resolve, 120));
    await userEvent.setup().click(row());
    expect(screen.getByRole('tablist', { name: 'Trocar disciplina' })).toBeTruthy();
  });

  it('keeps the chosen trimester across subjects, the Boletim tab on return and a reload', async () => {
    const data = gradesFixtureV1(false);
    const subjects = [...data.subjects].sort((a, b) => a.order - b.order);
    for (const subject of subjects.slice(0, 2)) {
      subject.periods = [
        { period: 'T1', final: { kind: 'score', value: 20, maximum: 30, meetsMinimum: true } },
        { period: 'T2', final: { kind: 'score', value: 21, maximum: 30, meetsMinimum: true } },
      ];
    }
    const [first, second] = subjects as [(typeof subjects)[number], (typeof subjects)[number]];
    const view = render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    const selected = (name: string) =>
      within(screen.getByRole('tablist', { name }))
        .getAllByRole('tab')
        .find((tab) => tab.getAttribute('aria-selected') === 'true')!.textContent;

    await user.click(screen.getByRole('tab', { name: /^2º Trimestre/u }));
    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    expect(selected('Períodos de ' + first.label)).toContain('2º Trimestre');

    await user.click(
      within(screen.getByRole('tablist', { name: 'Trocar disciplina' })).getByRole('tab', {
        name: second.label,
      }),
    );
    expect(selected('Períodos de ' + second.label)).toContain('2º Trimestre');

    await user.click(screen.getByRole('button', { name: 'Voltar para o boletim' }));
    expect(selected('Período das notas')).toContain('2º Trimestre');

    // A reload restores the same place from the history entry.
    await user.click(screen.getByRole('option', { name: new RegExp(second.label, 'u') }));
    view.unmount();
    render(<StudentPortalWorkspaceV1 data={data} />);
    await act(async () => {});
    expect(selected('Períodos de ' + second.label)).toContain('2º Trimestre');
  });

  it('clamps an overflowing activity description to two lines and reveals it on demand', async () => {
    // jsdom has no layout: report every clamped description as overflowing.
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('pa-partial-label') && !this.classList.contains('is-expanded')
        ? 80
        : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 40);
    const data = gradesFixtureV1(true);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));

    const long = screen.getByText(/Atividade com descrição oficial extensa/u);
    expect(long.classList.contains('is-expanded')).toBe(false);
    const toggle = within(long.parentElement!).getByRole('button', { name: 'Ver tudo' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(toggle);
    expect(long.classList.contains('is-expanded')).toBe(true);
    // The full text was always in the DOM; the toggle only changes how much is visible.
    expect(long.textContent).toContain('situação de aprendizagem');
    expect(
      within(long.parentElement!)
        .getByRole('button', { name: 'Ver menos' })
        .getAttribute('aria-expanded'),
    ).toBe('true');
  });

  it('shows the trimester trend by percentage, never on T1', async () => {
    const data = gradesFixtureV1(false);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    const scoreOf = (value: number, maximum: number) =>
      ({ kind: 'score', value, maximum, meetsMinimum: true }) as const;
    first.periods = [
      { period: 'T1', final: scoreOf(18, 30) },
      { period: 'T2', final: scoreOf(21, 30) },
      // 26 > 21 in raw points, but 65% < 70%: the trend must be "down".
      { period: 'T3', final: scoreOf(26, 40) },
    ];
    render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    const periods = screen.getByRole('tablist', { name: 'Períodos de ' + first.label });
    // Only the trimester on screen: its neighbours wait mounted beside it, inert.
    const shown = () =>
      within(document.querySelector<HTMLElement>('.pa-period-tabs [role="tabpanel"]')!);

    // The trend is a plain line under the status (option C, 27/09/2026), no button or tooltip.
    expect(shown().queryByText(/em relação ao/u)).toBeNull();
    await user.click(within(periods).getAllByRole('tab')[1]!);
    expect(shown().getByText('Subiu em relação ao 1º')).toBeTruthy();
    await user.click(within(periods).getAllByRole('tab')[2]!);
    // Still above the minimum, so the drop reads "Porém caiu".
    expect(shown().getByText('Porém caiu em relação ao 2º')).toBeTruthy();
  });

  it('omits the breakdown when the admin withholds partials, but says so when none exist', async () => {
    const data = gradesFixtureV1(false); // no `partials` key: showPartials off
    const first = data.subjects.find((subject) => subject.order === 1)!;
    const { unmount } = render(<StudentPortalWorkspaceV1 data={data} />);
    await userEvent
      .setup()
      .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    expect(screen.queryByText('Como o aluno foi em cada atividade')).toBeNull();
    expect(screen.queryByText('Nenhuma avaliação parcial publicada.')).toBeNull();
    unmount();
    window.history.replaceState(null, '', window.location.href);

    first.periods.find((p) => p.period === 'T1')!.partials = [];
    render(<StudentPortalWorkspaceV1 data={data} />);
    await userEvent
      .setup()
      .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    expect(screen.getByText('Nenhuma avaliação parcial publicada.')).toBeTruthy();
  });

  it('shows the Boletim up to the Nota final, never the released recoveries', async () => {
    const data = renderWorkspace();
    expect(data.subjects.some((subject) => subject.periods.some((p) => p.period === 'REC1'))).toBe(
      true,
    );
    const periods = screen.getByRole('tablist', { name: 'Período das notas' });
    expect(within(periods).queryByRole('tab', { name: /Recuperação/u })).toBeNull();

    const first = data.subjects.find((subject) => subject.order === 1)!;
    await userEvent
      .setup()
      .click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    const tabs = screen.getByRole('tablist', { name: 'Períodos de ' + first.label });
    expect(within(tabs).queryByRole('tab', { name: /REC/u })).toBeNull();
  });

  it('shows the final result only when the server sends a released outcome', () => {
    const data = gradesFixtureV1(false);
    const { unmount } = render(<StudentPortalWorkspaceV1 data={data} />);
    expect(screen.queryByText(/Resultado final/u)).toBeNull();
    unmount();

    data.profile.result = 'failed-attendance';
    render(<StudentPortalWorkspaceV1 data={data} />);
    expect(screen.getByText('Resultado final 2026')).toBeTruthy();
    expect(screen.getByText('Reprovado por falta')).toBeTruthy();
  });

  it('shows EM RECUPERAÇÃO with its subjects and the official wording of final situations', () => {
    const data = gradesFixtureV1(false);
    const [first, second] = [...data.subjects].sort((a, b) => a.order - b.order);
    data.profile.annualSituation = 'in-recovery';
    first!.annualSituation = 'recovery-pending';
    second!.annualSituation = 'recovery-pending';
    const { unmount } = render(<StudentPortalWorkspaceV1 data={data} />);
    expect(screen.getByText('Situação 2026')).toBeTruthy();
    expect(screen.getByText('O aluno fará prova de recuperação final em:')).toBeTruthy();
    expect(
      within(screen.getByRole('list', { name: 'Disciplinas em recuperação' }))
        .getAllByRole('listitem')
        .map((item) => item.querySelector('.chip')?.textContent),
    ).toEqual([first!.label, second!.label]);
    // The card, and on the 1º trimestre only the subject below its minimum there.
    expect(first!.periods.find((p) => p.period === 'T1')?.final).toMatchObject({
      meetsMinimum: false,
    });
    expect(second!.periods.find((p) => p.period === 'T1')?.final).toMatchObject({
      meetsMinimum: true,
    });
    const list = screen.getByRole('listbox', { name: 'Disciplinas publicadas' });
    expect(within(list).getAllByText('Em recuperação final')).toHaveLength(1);
    expect(
      within(within(list).getByRole('option', { name: new RegExp(first!.label, 'u') })).getByText(
        'Em recuperação final',
      ),
    ).toBeTruthy();
    unmount();

    data.profile.result = 'approved';
    data.profile.annualSituation = 'approved-after-recovery';
    first!.annualSituation = 'approved-after-recovery';
    delete second!.annualSituation;
    const { unmount: unmount2 } = render(<StudentPortalWorkspaceV1 data={data} />);
    expect(screen.getByText('Resultado final 2026')).toBeTruthy();
    // The card says it, with its own line; a subject approved by the recovery carries no chip.
    expect(screen.getAllByText('Aprovado pela recuperação')).toHaveLength(1);
    expect(
      screen.getByText(
        'Conseguiu! Que no próximo ano você supere seus desafios e seja aprovado sem recuperações.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText('Em recuperação final')).toBeNull();
    // Its summit: the climber beside the flag.
    expect(document.querySelectorAll('.pa-approval-flag')).toHaveLength(1);
    expect(document.querySelector('.pa-approval-climber')).not.toBeNull();
    unmount2();

    // A subject lost after the recovery says "Não aprovado".
    first!.annualSituation = 'not-approved';
    data.profile.annualSituation = 'failed-after-recovery';
    data.profile.result = 'failed';
    const { unmount: unmount3 } = render(<StudentPortalWorkspaceV1 data={data} />);
    expect(screen.getAllByText('Não aprovado').length).toBeGreaterThan(0);
    expect(screen.queryByText(/Parabéns|confiança|Conseguiu/u)).toBeNull();
    expect(document.querySelector('.pa-approval-scene')).toBeNull();
    unmount3();

    // The same subject, with the student approved by the Council: the Council's decision, so the
    // page never says "Não aprovado" under "Aprovado pelo Conselho".
    data.profile.annualSituation = 'approved-by-council';
    data.profile.result = 'approved';
    const { unmount: unmount4 } = render(<StudentPortalWorkspaceV1 data={data} />);
    const lost = screen.getByRole('option', { name: new RegExp(first!.label, 'u') });
    expect(within(lost).getByText('Aprovado pelo Conselho')).toBeTruthy();
    expect(screen.queryByText('Não aprovado')).toBeNull();
    unmount4();
    // Its recovery still without a grade: the Council did not wait for it either.
    first!.annualSituation = 'recovery-pending';
    const { unmount: unmount5 } = render(<StudentPortalWorkspaceV1 data={data} />);
    const pending = screen.getByRole('option', { name: new RegExp(first!.label, 'u') });
    expect(within(pending).getByText('Aprovado pelo Conselho')).toBeTruthy();
    expect(screen.queryByText('Em recuperação final')).toBeNull();
    unmount5();

    data.profile.result = 'approved';
    delete first!.annualSituation;
    // Each way of being approved has its own line, and its own summit: one flag, or the Council's
    // three.
    for (const [situation, line, flags] of [
      ['approved-direct', 'Conquista merecida. Parabéns!', 1],
      ['approved-by-council', 'Ganhou um voto de confiança. Faça valer daqui pra frente!', 3],
    ] as const) {
      data.profile.annualSituation = situation;
      const { unmount: next } = render(<StudentPortalWorkspaceV1 data={data} />);
      expect(screen.getByText(line)).toBeTruthy();
      expect(document.querySelectorAll('.pa-approval-flag')).toHaveLength(flags);
      expect(document.querySelector('.pa-approval-climber')).toBeNull();
      next();
    }
  });

  it('shows the Meta do ano only on the 2º tri tab, from marks already on screen', async () => {
    const data = gradesFixtureV1(false);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    // The gradebook's own verdict, and the points of the year (17,3 of 30 is below the 18 that pass).
    const scoreOf = (value: number, maximum: number, minimum: number) =>
      ({ kind: 'score', value, maximum, minimum, meetsMinimum: value >= minimum }) as const;
    data.points = {
      maximum: 100,
      minimum: 60,
      T1: { maximum: 30, minimum: 18 },
      T2: { maximum: 30, minimum: 18 },
      T3: { maximum: 40, minimum: 24 },
    };
    first.periods = [
      { period: 'T1', final: scoreOf(18.5, 30, 18) },
      { period: 'T2', final: scoreOf(17.3, 30, 18) },
      { period: 'T3', final: { kind: 'absent' } },
    ];
    render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    const periods = screen.getByRole('tablist', { name: 'Períodos de ' + first.label });
    // Only the trimester on screen: its neighbours wait mounted beside it, inert.
    const shown = () =>
      within(document.querySelector<HTMLElement>('.pa-period-tabs [role="tabpanel"]')!);

    expect(shown().queryByRole('heading', { name: /Faltam/u })).toBeNull();
    await user.click(within(periods).getAllByRole('tab')[1]!);
    // 60 − (18,5 + 17,3) = 24,2 in the 3º tri.
    expect(shown().getByRole('heading', { name: 'Faltam 24,2 pontos' })).toBeTruthy();
    expect(shown().getByText(/para fechar o ano em /u)).toBeTruthy();
    expect(shown().getByText('Meta do ano · 60 pontos')).toBeTruthy();
    expect(shown().queryByText(/2º tri:/u)).toBeNull();
    await user.click(within(periods).getAllByRole('tab')[2]!);
    expect(shown().queryByRole('heading', { name: /Faltam/u })).toBeNull();
  });

  it('restores Boletim with browser back after opening a discipline', async () => {
    const data = renderWorkspace();
    const user = userEvent.setup();
    const first = [...data.subjects].sort((a, b) => a.order - b.order)[0]!;
    const navigation = screen.getByRole('tablist', { name: 'Áreas do Portal do Aluno' });

    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
    expect(
      within(navigation).getByRole('tab', { name: 'Disciplina' }).getAttribute('aria-selected'),
    ).toBe('true');

    const state = {
      ...(window.history.state ?? {}),
      __studentPortalWorkspaceV1: { area: 'summary', subjectId: first.subjectId },
    };
    await act(async () => {
      window.dispatchEvent(new PopStateEvent('popstate', { state }));
    });

    expect(
      within(navigation).getByRole('tab', { name: 'Boletim' }).getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('ignores a Back that carries its own entry unchanged (another menu on the page moved)', async () => {
    renderWorkspace();
    const live = () => document.querySelector('[data-area-live]')!.className;
    const before = live();
    const unchanged = window.history.state.__studentPortalWorkspaceV1;
    // The Notas ⇄ Frequência menu keeps its own key in the same entry: only that key changed.
    await act(async () => {
      window.dispatchEvent(
        new PopStateEvent('popstate', {
          state: { __studentPortalWorkspaceV1: { ...unchanged }, pa3Page: 'grades' },
        }),
      );
    });
    expect(live()).toBe(before);
  });
});

/** A whole year for the first subject: its three trimesters and the official total. */
function yearFixtureV1(situation: 'approved-direct' | 'in-recovery') {
  const data = gradesFixtureV1(true);
  const first = data.subjects.find((subject) => subject.order === 1)!;
  first.periods = first.periods.filter((period) => period.period === 'T1');
  first.periods.push(
    { period: 'T2', final: score(25, 30, true) },
    { period: 'T3', final: score(30, 40, true) },
  );
  first.annualTotal = score(77.499, 100, situation === 'approved-direct');
  first.annualSituation = situation === 'approved-direct' ? 'approved-direct' : 'recovery-pending';
  data.profile.annualSituation = situation;
  data.profile.result = situation === 'approved-direct' ? 'approved' : 'in-progress';
  render(<StudentPortalWorkspaceV1 data={data} />);
  return first;
}

describe('Nota final of a discipline', () => {
  it('opens the year on one screen from the Boletim Nota final, without the trimester tabs', async () => {
    const first = yearFixtureV1('approved-direct');
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: /Nota final/u }));
    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));

    expect(screen.queryByRole('tablist', { name: 'Períodos de ' + first.label })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Aprovado' })).toBeTruthy();
    for (const stop of ['1º trimestre', '2º trimestre', '3º trimestre', 'Somando o ano'])
      expect(screen.getByRole('heading', { name: stop })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Recuperação final' })).toBeNull();
    // Each trimester against the one before, in shares of its points (the 3º is worth 40).
    expect(screen.getByText('Subiu de 74% para 83%')).toBeTruthy();
    expect(screen.getByText('Caiu de 83% para 75%')).toBeTruthy();
  });

  it('reads an activity when its column is tapped', async () => {
    const first = yearFixtureV1('approved-direct');
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: /Nota final/u }));
    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));

    const activities = screen.getByRole('group', { name: 'Atividades do 1º trimestre' });
    const column = within(activities).getByRole('button', { name: 'II AVALIAÇÃO: 5,0 de 10' });
    await user.click(column);
    expect(column.getAttribute('aria-pressed')).toBe('true');
    expect(activities.parentElement!.textContent).toContain('II AVALIAÇÃO5,0 de 10');
  });

  it('draws the neighbouring year beside the one on screen, out of reach, and a tap on the bar brings that same page in', async () => {
    const data = gradesFixtureV1(true);
    const [first, second] = [...data.subjects].sort((a, b) => a.order - b.order);
    for (const subject of [first!, second!]) {
      subject.periods = subject.periods.filter((period) => period.period === 'T1');
      subject.periods.push(
        { period: 'T2', final: score(25, 30, true) },
        { period: 'T3', final: score(30, 40, true) },
      );
      subject.annualTotal = score(77.499, 100, true);
      subject.annualSituation = 'approved-direct';
    }
    data.profile.annualSituation = 'approved-direct';
    data.profile.result = 'approved';
    render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: /Nota final/u }));
    await user.click(screen.getByRole('option', { name: new RegExp(first!.label, 'u') }));

    // Opening draws that year alone; its neighbour comes once it is in.
    const pages = () => [...document.querySelectorAll<HTMLElement>('.pa-year-page')];
    expect(pages().map((page) => page.dataset.place)).toEqual(['live']);
    await waitFor(() =>
      expect(pages().map((page) => page.dataset.place)).toEqual(['live', 'next']),
    );
    const [live, beside] = pages();
    // Beside: not read aloud, and nothing in it takes the keyboard.
    expect(live!.hasAttribute('aria-hidden')).toBe(false);
    expect(beside!.getAttribute('aria-hidden')).toBe('true');
    const columns = (page: HTMLElement) => [...page.querySelectorAll('.pa-year-act')];
    expect(columns(live!).length).toBeGreaterThan(0);
    expect(columns(live!).every((column) => !column.hasAttribute('tabindex'))).toBe(true);
    expect(columns(beside!).every((column) => column.getAttribute('tabindex') === '-1')).toBe(true);

    await user.click(
      within(screen.getByRole('tablist', { name: 'Trocar disciplina' })).getByRole('tab', {
        name: new RegExp(second!.label, 'u'),
      }),
    );
    // The page that waited beside is the one on screen now, not another one built for it.
    await waitFor(() => expect(beside!.dataset.place).toBe('live'));
    expect(beside!.hasAttribute('aria-hidden')).toBe(false);
    expect(live!.dataset.place).toBe('prev');
    expect(live!.getAttribute('aria-hidden')).toBe('true');
  });

  it('a tap on the bar changes the discipline at once and then slides it in beside the one left', async () => {
    // A browser that animates: the disciplines' slide ends only when told to.
    const slides: (() => void)[] = [];
    function animate(this: Element) {
      let done = () => undefined as void;
      const finished = new Promise<void>((resolve) => {
        done = resolve;
      });
      if (this.classList.contains('pa-swipe-track')) slides.push(done);
      return { finished, cancel: () => undefined, finish: () => done() };
    }
    Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: animate });
    onTestFinished(() => {
      delete (Element.prototype as { animate?: unknown }).animate;
    });
    const data = gradesFixtureV1(true);
    const [first, second] = [...data.subjects].sort((a, b) => a.order - b.order);
    for (const subject of [first!, second!]) {
      subject.periods = subject.periods.filter((period) => period.period === 'T1');
      subject.periods.push(
        { period: 'T2', final: score(25, 30, true) },
        { period: 'T3', final: score(30, 40, true) },
      );
      subject.annualTotal = score(77.499, 100, true);
      subject.annualSituation = 'approved-direct';
    }
    data.profile.annualSituation = 'approved-direct';
    data.profile.result = 'approved';
    render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: /Nota final/u }));
    await user.click(screen.getByRole('option', { name: new RegExp(first!.label, 'u') }));
    const pages = () => [...document.querySelectorAll<HTMLElement>('.pa-year-page')];
    await waitFor(() =>
      expect(pages().map((page) => page.dataset.place)).toEqual(['live', 'next']),
    );
    const [left, chosen] = pages();

    const bar = screen.getByRole('tablist', { name: 'Trocar disciplina' });
    await user.click(within(bar).getByRole('tab', { name: new RegExp(second!.label, 'u') }));
    // Before the slide ends: the bar, the title and the page are already the one chosen, and the
    // one left waits beside it.
    expect(slides).toHaveLength(1);
    expect(
      within(bar)
        .getByRole('tab', { name: new RegExp(second!.label, 'u') })
        .getAttribute('aria-selected'),
    ).toBe('true');
    expect(screen.getByRole('heading', { name: second!.label })).toBeTruthy();
    expect([chosen!.dataset.place, left!.dataset.place]).toEqual(['live', 'prev']);

    await act(async () => slides[0]!());
    expect([chosen!.dataset.place, left!.dataset.place]).toEqual(['live', 'prev']);
  });

  it('opens the year of a subject an N/C left without a total, with its recovery', async () => {
    const data = gradesFixtureV1(true);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    first.periods = [
      { period: 'T1', final: score(12, 30, false) },
      { period: 'T2', final: score(25, 30, true) },
      { period: 'T3', final: score(18, 40, false) },
      { period: 'REC1', final: { kind: 'nc' } },
      { period: 'REC3', final: score(28, 40, true) },
    ];
    delete first.annualTotal;
    first.annualSituation = 'failed-no-show';
    data.profile.annualSituation = 'failed-no-show';
    data.profile.result = 'failed';
    render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: /Nota final/u }));
    await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));

    expect(screen.getByRole('heading', { name: 'Não aprovado' })).toBeTruthy();
    expect(screen.getByText('Não compareceu à prova de recuperação.')).toBeTruthy();
    const stop = screen.getByRole('article', { name: 'Recuperação final' });
    expect(within(stop).getByText('Não compareceu')).toBeTruthy();
  });

  it('shows each recovery the student sat on the Nota final row and beside the trimester mark it replaces', async () => {
    const data = gradesFixtureV1(true);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    first.periods = [
      { period: 'T1', final: score(12, 30, false) },
      { period: 'T2', final: score(25, 30, true) },
      { period: 'T3', final: score(18, 40, false) },
      { period: 'REC1', final: score(21, 30, true) },
      { period: 'REC3', final: { kind: 'nc' } },
    ];
    first.annualTotal = score(64, 100, false);
    first.annualSituation = 'failed-no-show';
    data.profile.annualSituation = 'failed-no-show';
    data.profile.result = 'failed';
    render(<StudentPortalWorkspaceV1 data={data} />);
    const user = userEvent.setup();
    const row = () => screen.getByRole('option', { name: new RegExp(first.label, 'u') });
    expect(row().querySelector('.pa-list-rec')).toBeNull();
    await user.click(screen.getByRole('tab', { name: /Nota final/u }));
    expect([...row().querySelectorAll('.pa-list-rec')].map((chip) => chip.textContent)).toEqual([
      'Recuperação do 1º trimestre: 21,0',
      'Recuperação do 3º trimestre: N/C',
    ]);
    await user.click(row());

    const stop = screen.getByRole('article', { name: 'Recuperação final' });
    const rows = within(stop).getAllByRole('listitem');
    expect(rows.map((row) => [row.textContent, row.dataset.band])).toEqual([
      ['Prova de recuperação do 1º trimestrenota do trimestre: 12,021,0de 30 pontos70%', 'good'],
      ['Prova de recuperação do 3º trimestrenota do trimestre: 18,0Não compareceu', 'below'],
    ]);
    expect(within(stop).getByText('Não compareceu à prova')).toBeTruthy();
    // The year's sum: each trimester with the mark that counted, the recovery's grade where it has
    // one; the N/C leaves the trimester's own mark.
    const sum = screen.getByRole('article', { name: /Somando o ano/u });
    expect(
      [...sum.querySelectorAll('.pa-year-sum-legend li')].map((item) => item.textContent),
    ).toEqual(['1º tri (recuperação)', '2º tri', '3º tri']);
    expect([...sum.querySelectorAll('.pa-year-sum-part')].map((part) => part.textContent)).toEqual([
      '21,0',
      '25,0',
      '18,0',
    ]);
    // The best trimester is not told beside a sum that counts other marks.
    expect(within(sum).queryByText(/^Melhor:/u)).toBeNull();
  });

  it('opens nothing from the Nota final while the student is in recovery', async () => {
    const first = yearFixtureV1('in-recovery');
    const user = userEvent.setup();
    const navigation = screen.getByRole('tablist', { name: 'Áreas do Portal do Aluno' });
    await user.click(screen.getByRole('tab', { name: /Nota final/u }));
    const option = screen.getByRole('option', { name: new RegExp(first.label, 'u') });
    expect(option.querySelector('.pa-list-chevron')).toBeNull();

    await user.click(option);
    expect(
      within(navigation).getByRole('tab', { name: 'Boletim' }).getAttribute('aria-selected'),
    ).toBe('true');
    expect(screen.queryByRole('heading', { name: 'Somando o ano' })).toBeNull();
  });
});

describe('Relatório do trimestre summary on the Boletim', () => {
  const summary = (period: 'T1' | 'T2') => ({
    period,
    mode: 'conclusion' as const,
    message: { code: 'summary.all-good' as const, variant: 0 },
    attentionSubjectIds: [] as number[],
  });
  const withT2 = () => {
    const data = gradesFixtureV1(false);
    const first = data.subjects.find((subject) => subject.order === 1)!;
    first.periods = [
      { period: 'T1', final: { kind: 'score', value: 20, maximum: 30, meetsMinimum: true } },
      { period: 'T2', final: { kind: 'score', value: 21, maximum: 30, meetsMinimum: true } },
    ];
    return data;
  };

  it('shows a trimester summary only on its own tab', async () => {
    const data = { ...withT2(), closingSummaries: [summary('T2')] };
    render(<StudentPortalWorkspaceV1 data={data} />);
    expect(screen.queryByText(/Relatório do 2º trimestre/u)).toBeNull();
    await userEvent.setup().click(screen.getByRole('tab', { name: /^2º Trimestre/u }));
    expect(await screen.findByText(/Relatório do 2º trimestre/u)).toBeTruthy();
  });

  it('uses the per-trimester summaries when the server sends them', async () => {
    const data = { ...withT2(), closingSummaries: [summary('T1'), summary('T2')] };
    render(<StudentPortalWorkspaceV1 data={data} />);
    expect(screen.getByText(/Relatório do 1º trimestre/u)).toBeTruthy();
    expect(screen.queryByText(/Relatório do 2º trimestre/u)).toBeNull();
  });

  it('shows "Novo" on the summary of the trimester tab just opened, not the first one read', async () => {
    globalThis.localStorage.clear();
    // The 1º trimestre summary was already seen on this browser; the 2º one has just come out.
    render(<StudentPortalWorkspaceV1 data={{ ...withT2(), closingSummaries: [summary('T1')] }} />);
    cleanup();
    const data = { ...withT2(), closingSummaries: [summary('T1'), summary('T2')] };
    render(<StudentPortalWorkspaceV1 data={data} />);
    const first = screen.getByRole('region', { name: /Relatório do 1º trimestre/u });
    expect(within(first).queryByText('Novo')).toBeNull();
    await userEvent.setup().click(screen.getByRole('tab', { name: /^2º Trimestre/u }));
    const second = await screen.findByRole('region', { name: /Relatório do 2º trimestre/u });
    expect(within(second).getByText('Novo')).toBeTruthy();
  });
});

it('goes back to the Boletim from the arrow beside the discipline icon', async () => {
  const data = renderWorkspace();
  const user = userEvent.setup();
  const first = [...data.subjects].sort((a, b) => a.order - b.order)[0]!;
  const navigation = screen.getByRole('tablist', { name: 'Áreas do Portal do Aluno' });
  await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
  await user.click(screen.getByRole('button', { name: 'Voltar para o boletim' }));
  expect(
    within(navigation).getByRole('tab', { name: 'Boletim' }).getAttribute('aria-selected'),
  ).toBe('true');
  expect(screen.getByRole('heading', { name: 'Minhas notas' })).toBeTruthy();
});

/*
 * Review 13/11/2026: A10 (scroll on Boletim ⇄ Disciplina), A16 (meter percent in integers) and
 * A17 (a drop of exactly 10 points).
 */
type PeriodsV1 = ReturnType<typeof gradesFixtureV1>['subjects'][number]['periods'];
const scoreOf = (value: number, maximum: number) =>
  ({ kind: 'score', value, maximum, meetsMinimum: value * 100 >= maximum * 60 }) as const;

/** Opens the first discipline with these periods, on the period tab at `tab`. */
async function openFirstOn(periods: PeriodsV1, tab: number) {
  const data = gradesFixtureV1(false);
  const first = data.subjects.find((subject) => subject.order === 1)!;
  first.periods = periods;
  render(<StudentPortalWorkspaceV1 data={data} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
  const bar = screen.getByRole('tablist', { name: 'Períodos de ' + first.label });
  await user.click(within(bar).getAllByRole('tab')[tab]!);
}

it('A16: 23,4 of 30 fills the meter to 78%, not 77%', async () => {
  await openFirstOn(
    [
      { period: 'T1', final: scoreOf(12, 30) },
      { period: 'T2', final: scoreOf(23.4, 30) },
    ],
    1,
  );
  expect(screen.getByRole('img', { name: /^78% dos pontos/u })).toBeTruthy();
  expect(screen.queryByRole('img', { name: /^77% dos pontos/u })).toBeNull();
});

it('A17: a drop of exactly 10 points below the minimum reads "consideravelmente"', async () => {
  await openFirstOn(
    [
      { period: 'T1', final: scoreOf(17, 30) },
      { period: 'T2', final: scoreOf(14, 30) },
    ],
    1,
  );
  expect(screen.getByText('Caiu consideravelmente em relação ao 1º')).toBeTruthy();
});

it('compares nothing with a trimester that still takes grades', async () => {
  await openFirstOn(
    [
      { period: 'T1', final: scoreOf(23, 30) },
      { period: 'T2', final: { ...scoreOf(4, 30), meetsMinimum: null } },
    ],
    1,
  );
  expect(screen.queryByText(/em relação ao 1º/u)).toBeNull();
});

it('A17: a drop of less than 10 points stays plain', async () => {
  await openFirstOn(
    [
      { period: 'T1', final: scoreOf(17, 30) },
      { period: 'T2', final: scoreOf(14.1, 30) },
    ],
    1,
  );
  expect(screen.getByText('Caiu em relação ao 1º')).toBeTruthy();
});

it('A10: opening a discipline from far down the Boletim brings the top into view and focuses its title', async () => {
  const data = gradesFixtureV1(false);
  const first = [...data.subjects].sort((a, b) => a.order - b.order)[0]!;
  render(<StudentPortalWorkspaceV1 data={data} />);
  const scrollTo = vi.fn();
  vi.stubGlobal('scrollTo', scrollTo);
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 900 });
  const user = userEvent.setup();

  await user.click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
  // jsdom has no layout: the sheet's top is 0 in the viewport, so the window goes to 900 - 16.
  expect(scrollTo).toHaveBeenCalledWith({ top: 884, behavior: 'instant' });
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: first.label }));

  scrollTo.mockClear();
  await user.click(screen.getByRole('button', { name: 'Voltar para o boletim' }));
  expect(scrollTo).toHaveBeenCalledWith({ top: 884, behavior: 'instant' });
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Minhas notas' }));
});

it('A10: a window already above the sheet is left where it is', async () => {
  const data = gradesFixtureV1(false);
  const first = [...data.subjects].sort((a, b) => a.order - b.order)[0]!;
  render(<StudentPortalWorkspaceV1 data={data} />);
  const scrollTo = vi.fn();
  vi.stubGlobal('scrollTo', scrollTo);
  await userEvent.setup().click(screen.getByRole('option', { name: new RegExp(first.label, 'u') }));
  expect(scrollTo).not.toHaveBeenCalled();
});

/*
 * "Mín. 18 · Máx. 30" (owner request 01/11/2026): what the trimester is worth and the mark that passes
 * it, both the server's; without the passing mark the tab reads "Máx. 30" only.
 */

const termValueText = () => document.querySelector('.pa-term-value')?.textContent;

describe('trimester value under the Boletim tab', () => {
  it('states the passing mark the server sends, whatever the school set', () => {
    const data = gradesFixtureV1(false);
    for (const subject of data.subjects)
      for (const period of subject.periods)
        if (period.final.kind === 'score' && period.final.maximum)
          period.final = { ...period.final, maximum: 60, minimum: 42 };
    render(<StudentPortalWorkspaceV1 data={data} />);
    expect(termValueText()).toBe('Mín. 42 · Máx. 60');
  });

  it('shows only what the trimester is worth without a passing mark', () => {
    render(<StudentPortalWorkspaceV1 data={gradesFixtureV1(false)} />);
    expect(termValueText()).toBe('Máx. 30');
  });

  it('takes the points of the year for a trimester with no mark out yet', () => {
    const data = gradesFixtureV1(false);
    data.points = {
      maximum: 200,
      minimum: 140,
      T1: { maximum: 60, minimum: 42 },
      T2: { maximum: 60, minimum: 42 },
      T3: { maximum: 80, minimum: 56 },
    };
    for (const subject of data.subjects)
      subject.periods = [
        { period: 'T1', final: { kind: 'absent' } },
        { period: 'T2', final: { kind: 'absent' } },
      ];
    render(<StudentPortalWorkspaceV1 data={data} />);
    expect(termValueText()).toBe('Mín. 42 · Máx. 60');
  });
});

it('marks the minimum on the meter where the school set it, aloud too', async () => {
  const scoreIn = (value: number) =>
    ({ kind: 'score', value, maximum: 60, minimum: 42, meetsMinimum: value >= 42 }) as const;
  await openFirstOn(
    [
      { period: 'T1', final: scoreIn(30) },
      { period: 'T2', final: scoreIn(45) },
    ],
    1,
  );
  const meter = screen.getByRole('img', { name: '75% dos pontos; o mínimo é 42,0' });
  expect(meter.querySelector<HTMLElement>('.pa-score-meter-minimum')!.style.left).toBe('70%');
});
