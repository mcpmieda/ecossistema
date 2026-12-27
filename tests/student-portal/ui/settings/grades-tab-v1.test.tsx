import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GradeShowV1 } from '../../../../src/features/student-portal-admin/settings/grades-tab-v1';
import {
  AccessPlanCardV1,
  AccessReviewSummaryV1,
} from '../../../../src/features/student-portal-admin/settings/access-plan-v1';
import { SchoolYearV1 } from '../school-year-v1';
import { SETTINGS_CLASS_V1, settingsFixtureV1 } from './fixtures-v1';

const SHOW = '2026-10-20T13:00:00.000Z'; // 10:00 in São Paulo
const HIDE = '2026-10-20T21:00:00.000Z'; // 18:00
const empty = { enabled: false, schedule: [] };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date('2026-10-20T12:58:00Z'));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup() {
  const settings = settingsFixtureV1();
  settings.value.calendar.disclosure = {
    mode: 'agenda',
    periods: {
      T1: {
        enabled: false,
        schedule: [
          { at: SHOW, action: 'open' },
          { at: HIDE, action: 'close' },
        ],
      },
      T2: empty,
      T3: empty,
      REC1: empty,
      REC2: empty,
      REC3: empty,
    },
  };
  const review = vi.fn();
  render(
    <GradeShowV1
      settings={settings}
      gradeKey="T1"
      canWrite
      disabled={false}
      review={review}
      onDirtyChange={() => {}}
    />,
  );
  return review;
}

describe('Aba Notas schedule rows', () => {
  it('drops a saved action once it happens while the page is open', () => {
    setup();
    expect(screen.getAllByRole('button', { name: /Remover agendamento/ })).toHaveLength(2);
    act(() => {
      vi.advanceTimersByTime(7 * 60_000);
    });
    expect(screen.getAllByRole('button', { name: /Remover agendamento/ })).toHaveLength(1);
  });

  it('saves the other rows when a saved action already happened', () => {
    const review = setup();
    // Edited before 10:00: the Ocultar is removed and the Mostrar 10:00 stays as it was.
    fireEvent.click(screen.getByRole('button', { name: 'Remover agendamento 2' }));
    act(() => {
      vi.advanceTimersByTime(7 * 60_000);
    });
    fireEvent.click(screen.getByRole('button', { name: /Salvar agendamentos/ }));
    expect(screen.queryByText('Cada agendamento precisa estar no futuro.')).toBeNull();
    expect(review).toHaveBeenCalledTimes(1);
    const calendar = review.mock.calls[0]![0].value.calendar;
    expect(calendar.disclosure.periods.T1).toEqual({ enabled: true, schedule: [] });
  });
});

describe('Entrada no Portal schedule rows (same rows as the Notas tab)', () => {
  const CLOSE = '2026-10-20T13:00:00.000Z'; // 10:00
  const OPEN = '2026-10-20T21:00:00.000Z'; // 18:00
  function setupAccess(settings = settingsFixtureV1()) {
    settings.value.accessEnabled = true;
    settings.value.accessSchedule = [
      { at: CLOSE, action: 'close' },
      { at: OPEN, action: 'open' },
    ];
    const review = vi.fn();
    render(
      <AccessPlanCardV1
        settings={settings}
        canWrite
        disabled={false}
        sourceLabel="Escola · 2026"
        review={review}
        onDirtyChange={() => {}}
      />,
    );
    return review;
  }

  it('drops a saved action once it happens while the page is open', () => {
    setupAccess();
    expect(screen.getAllByRole('button', { name: /Remover agendamento/ })).toHaveLength(2);
    act(() => {
      vi.advanceTimersByTime(7 * 60_000);
    });
    expect(screen.getAllByRole('button', { name: /Remover agendamento/ })).toHaveLength(1);
  });

  it('of a year still to begin, says nothing of the Portal now', () => {
    const settings = settingsFixtureV1();
    settings.scope = { kind: 'school', academicYear: 2027 };
    settings.value.accessEnabled = true;
    settings.value.accessSchedule = [];
    const plan = { enabled: false, schedule: [] };
    const card = (currentYear: number) => (
      <SchoolYearV1 year={2027} currentYear={currentYear}>
        <AccessPlanCardV1
          settings={settings}
          canWrite
          disabled={false}
          sourceLabel="Escola · 2027"
          review={() => {}}
          onDirtyChange={() => {}}
        />
        <AccessReviewSummaryV1 year={2027} plan={plan} now={Date.now()} wasOpen />
      </SchoolYearV1>
    );
    const { rerender } = render(card(2026));
    expect(screen.getByText('Aberto em 2027')).toBeTruthy();
    expect(screen.getByText('a partir do primeiro dia de aula')).toBeTruthy();
    expect(screen.getByRole('switch', { name: 'Portal aberto em 2027' })).toBeTruthy();
    expect(screen.getByText('Ninguém poderá entrar em 2027.')).toBeTruthy();
    expect(screen.queryByText(/agora/u)).toBeNull();
    // Its classes began: the switch is the Portal now.
    rerender(card(2027));
    expect(screen.getByText('Aberto agora')).toBeTruthy();
    expect(screen.getByText('até alguém fechar')).toBeTruthy();
  });

  it('shows the next changes on a line: a class only opens while the school is open too', () => {
    const settings = settingsFixtureV1(SETTINGS_CLASS_V1);
    // The school opens after the class, at the second of two Abrir in a row: the first does nothing.
    settings.schoolAccess = {
      enabled: true,
      schedule: [
        { at: CLOSE, action: 'close' },
        { at: '2026-10-20T22:00:00.000Z', action: 'open' },
        { at: '2026-10-20T23:00:00.000Z', action: 'open' },
      ],
    };
    setupAccess(settings);
    const line = within(screen.getByRole('list', { name: 'Próximas mudanças' }));
    const steps = line.getAllByRole('listitem').map((step) => step.textContent);
    expect(steps).toHaveLength(3);
    expect(steps[0]).toBe('Abertoagora');
    expect(steps[1]).toMatch(/^Fecha.*10:00/u);
    expect(steps[2]).toMatch(/^Abre.*20:00/u);
  });

  it('saves the other rows when a saved action already happened', () => {
    const review = setupAccess();
    fireEvent.click(screen.getByRole('button', { name: 'Remover agendamento 2' }));
    act(() => {
      vi.advanceTimersByTime(7 * 60_000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar agendamentos' }));
    expect(screen.queryByText('Cada agendamento precisa estar no futuro.')).toBeNull();
    expect(review).toHaveBeenCalledTimes(1);
    expect(review.mock.calls[0]![0].value).toMatchObject({
      accessEnabled: false,
      accessSchedule: [],
    });
  });
});
