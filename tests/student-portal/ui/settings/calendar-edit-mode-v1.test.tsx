// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PolicyLayoutV1 } from '../../../../src/features/student-portal-admin/settings/policy-layout-v1';
import { StudentSettingsV1 } from '../../../../src/features/student-portal-admin/settings/student-settings-v1';
import type { PortalAdminClientV1 } from '../../../../src/features/student-portal-admin/shared/admin-client-v1';
import { settingsFixtureV1 } from './fixtures-v1';

/*
 * Owner request 23/10/2026: the Calendário policy opens read-only, so nothing changes by an
 * accidental click. "Editar" unlocks the calendar and the bells (their save buttons only exist
 * then); "Sair da edição" locks them again and discards unsaved drafts. The Horário switch has its
 * own tab since 09/11/2026 and is never locked.
 */
afterEach(cleanup);

const layout = (editable: boolean) => {
  let mounts = 0;
  const Editor = ({ editing, name }: { editing: boolean; name: string }) => {
    const [id] = useState(() => ++mounts); // A new id only on a new mount.
    return <p data-testid={name}>{`${name}:${editing ? 'edita' : 'lê'}:${id}`}</p>;
  };
  render(
    <PolicyLayoutV1
      disabled={false}
      calendarEditable={editable}
      field={(name) => <span key={name}>{`${name}:campo`}</span>}
      schoolCalendar={(editing) => <Editor editing={editing} name="calendario" />}
      schoolBells={(editing) => <Editor editing={editing} name="sinais" />}
    />,
  );
  fireEvent.click(screen.getByRole('tab', { name: 'Calendário' }));
};

it('opens read-only and unlocks everything only after "Editar"', () => {
  layout(true);
  expect(screen.getByTestId('calendario').textContent).toMatch(/^calendario:lê/u);
  expect(screen.getByTestId('sinais').textContent).toMatch(/^sinais:lê/u);
  fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
  expect(screen.getByTestId('calendario').textContent).toMatch(/^calendario:edita/u);
  expect(screen.getByTestId('sinais').textContent).toMatch(/^sinais:edita/u);
  expect(screen.getByText('Modo de edição')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
});

it('"Sair da edição" locks again and remounts the editors (unsaved drafts are discarded)', () => {
  layout(true);
  fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
  const mount = (text: string | null) => text?.split(':')[2];
  const before = mount(screen.getByTestId('calendario').textContent);
  fireEvent.click(screen.getByRole('button', { name: 'Sair da edição' }));
  const after = screen.getByTestId('calendario').textContent!;
  expect(after).toMatch(/^calendario:lê/u);
  expect(mount(after)).not.toBe(before);
  expect(screen.getByRole('button', { name: 'Editar' })).toBeTruthy();
});

it('"Sair da edição" stays on the year the calendar was on', async () => {
  const settings = settingsFixtureV1();
  const query = vi.fn(async ({ operation }: { operation: string }) => {
    if (operation === 'settings') return { state: 'settings', settings };
    if (operation === 'school-calendar') return { state: 'school-calendar', calendar: null };
    throw new Error('not read here');
  });
  const client = { query, command: vi.fn() } as unknown as PortalAdminClientV1;
  render(<StudentSettingsV1 client={client} scope={settings.scope} canWrite />);
  fireEvent.click(await screen.findByRole('tab', { name: 'Calendário' }));
  fireEvent.click(await screen.findByRole('radio', { name: '2027' }));
  await screen.findByText('Calendário escolar 2027');
  fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Sair da edição' }));
  expect(await screen.findByText('Calendário escolar 2027')).toBeTruthy();
});

it('a person who cannot change the policies sees no "Editar"', () => {
  layout(false);
  expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
});

it('mounts the calendar and the bells (and their reads) only on the first visit to the tab', () => {
  const opened: string[] = [];
  render(
    <PolicyLayoutV1
      disabled={false}
      field={(name) => <span key={name}>{name}</span>}
      schoolCalendar={() => {
        opened.push('calendario');
        return null;
      }}
      schoolBells={() => {
        opened.push('sinais');
        return null;
      }}
    />,
  );
  expect(opened).toEqual([]);
  fireEvent.click(screen.getByRole('tab', { name: 'Calendário' }));
  expect(opened).toContain('calendario');
  expect(opened).toContain('sinais');
});

it('has no Calendário tab where there is no school calendar (class, shift and student)', () => {
  render(<PolicyLayoutV1 disabled={false} field={(name) => <span key={name}>{name}</span>} />);
  expect(screen.queryByRole('tab', { name: 'Calendário' })).toBeNull();
  expect(screen.getByRole('tab', { name: 'Acesso' })).toBeTruthy();
});
