import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PortalDemoAppV1 } from '../../../../src/student-portal/portal-demo-app-v1';
import { setupOperationsDomV1 } from '../overview/dom-v1';

beforeEach(setupOperationsDomV1);
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('keeps the demo on screen for every data set with the in-progress closing terms', () => {
  render(<PortalDemoAppV1 />);
  fireEvent.click(screen.getByRole('checkbox', { name: 'Usar termos de conclusão' }));
  const datasets = screen.getAllByRole('combobox')[0]!;
  for (const { value } of datasets.querySelectorAll('option')) {
    fireEvent.change(datasets, { target: { value } });
    expect(screen.getByRole('heading', { level: 1, name: 'Portal do Aluno' })).toBeTruthy();
  }
});
