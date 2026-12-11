import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useHistoryStepV1 } from '../src/shared/ui/history-step-v1';
import { Tooltip } from '../src/shared/ui/tap-tooltip-v1';

const tick = (ms = 0) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  document.body.innerHTML = '';
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const parsePeriod = (value: unknown) =>
  value !== null &&
  typeof value === 'object' &&
  typeof (value as { period?: unknown }).period === 'number'
    ? { period: (value as { period: number }).period }
    : null;

function Periods() {
  const [view, setView] = useState({ period: 1 });
  useHistoryStepV1('test-periods', view, setView, parsePeriod);
  return (
    <>
      <p data-testid="period">{view.period}</p>
      {[1, 2, 3].map((period) => (
        <button key={period} type="button" onClick={() => setView({ period })}>
          {`Período ${period}`}
        </button>
      ))}
    </>
  );
}

describe('history steps v1', () => {
  it('takes the step away when the view goes straight back, so back does not reopen it', async () => {
    render(<Periods />);
    await tick(450);
    fireEvent.click(screen.getByText('Período 2'));
    await tick(200);
    const push = vi.spyOn(window.history, 'pushState');
    const back = vi.spyOn(window.history, 'back');
    // Closing with the screen's own button returns to the view before the step.
    fireEvent.click(screen.getByText('Período 1'));
    expect(screen.getByTestId('period').textContent).toBe('1');
    await waitFor(() => expect(back).toHaveBeenCalledTimes(1));
    expect(push).not.toHaveBeenCalled();
    await waitFor(() =>
      expect((window.history.state as Record<string, unknown>)['step-v1:test-periods']).toEqual({
        period: 1,
      }),
    );
    push.mockRestore();
    back.mockRestore();
  });

  it('keeps a correction made right after loading in the same step', async () => {
    const start = window.history.length;
    const { rerender } = renderHook(
      ({ value }) => useHistoryStepV1('test-load', value, () => {}, parsePeriod),
      {
        initialProps: { value: { period: 1 } },
      },
    );
    rerender({ value: { period: 2 } });
    await tick(20);
    expect(window.history).toHaveLength(start);
    expect((window.history.state as Record<string, unknown>)['step-v1:test-load']).toEqual({
      period: 2,
    });
  });
});

describe('tooltip on touch v1', () => {
  const tap = (element: Element) => {
    fireEvent.pointerDown(element, { pointerType: 'touch' });
    fireEvent.pointerUp(element, { pointerType: 'touch' });
    fireEvent.click(element);
  };
  it('opens with a tap, closes with a tap outside, and leaves a wrapped button its tap', async () => {
    const press = vi.fn();
    render(
      <>
        <Tooltip>
          <Tooltip.Trigger aria-label="Sobre">i</Tooltip.Trigger>
          <Tooltip.Content>Explicação sintética.</Tooltip.Content>
        </Tooltip>
        <Tooltip>
          <Tooltip.Trigger>
            <button type="button" onClick={press}>
              Editar
            </button>
          </Tooltip.Trigger>
          <Tooltip.Content>Nome do botão.</Tooltip.Content>
        </Tooltip>
        <p>Fora.</p>
      </>,
    );
    tap(screen.getByLabelText('Sobre'));
    expect(await screen.findByText('Explicação sintética.')).toBeTruthy();
    fireEvent.pointerDown(screen.getByText('Fora.'), { pointerType: 'touch' });
    await tick(300);
    expect(screen.queryByText('Explicação sintética.')).toBeNull();
    tap(screen.getByText('Editar'));
    expect(press).toHaveBeenCalledTimes(1);
    await tick(50);
    expect(screen.queryByText('Nome do botão.')).toBeNull();
  });
});
