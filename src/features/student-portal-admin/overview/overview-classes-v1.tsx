import { Table } from '@heroui/react';
import { School } from 'lucide-react';
import type { AdminReadResponseV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import { DeskCardV1, DeskSplitV1, DeskValueV1, type DeskToneV1 } from '../../../shared/ui/desk-v1';
import { accountStateCountsV1 } from './overview-dashboard-v1';

type OverviewV2 = Extract<AdminReadResponseV2, { state: 'overview' }>;
type ClassRowV1 = OverviewV2['classes'][number];
export type ClassLabelV1 = Readonly<{ id: number; label: string }>;

export const ZERO_COUNTS_V1: ClassRowV1['counts'] = {
  accounts: 0,
  withoutCard: 0,
  active: 0,
  pendingActivation: 0,
  resetRequired: 0,
  blocked: 0,
  accessEnabled: 0,
  accessPermitted: 0,
  validSessions: 0,
};
const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

/** Every class with its label, in school order; at the end, who has an account and no class. */
export function overviewClassRowsV1(
  classes: readonly ClassRowV1[],
  labels: readonly ClassLabelV1[],
) {
  const counts = new Map(classes.map((row) => [row.classId, row.counts]));
  // A class in the catalog with no student still shows, with zeros.
  const rows: { id: number | null; label: string; counts: ClassRowV1['counts'] }[] = labels
    .map(({ id, label }) => ({ id, label, counts: counts.get(id) ?? ZERO_COUNTS_V1 }))
    .sort((a, b) => collator.compare(a.label, b.label));
  const apart = counts.get(null);
  if (apart?.accounts) rows.push({ id: null, label: 'Sem turma', counts: apart });
  return rows;
}

const columns = [
  ['accounts', 'Alunos'],
  ['active', 'Ativas'],
  ['pendingActivation', '1º acesso'],
  ['resetRequired', 'Redefinir'],
  ['withoutCard', 'Sem cartão'],
  ['blocked', 'Bloqueadas'],
  ['validSessions', 'Sessões'],
] as const;
/** Numbers that ask for the school's attention get a colour; the rest stay plain. */
const attention: Partial<Record<(typeof columns)[number][0], DeskToneV1>> = {
  withoutCard: 'warning',
  pendingActivation: 'warning',
  resetRequired: 'warning',
  blocked: 'danger',
};

/** All classes read in the same school summary; the line chosen is the class of the numbers
 * above. */
export function OverviewClassesV1({
  classes,
  labels,
  selectedId,
  onChoose,
}: Readonly<{
  classes: readonly ClassRowV1[];
  labels: readonly ClassLabelV1[];
  selectedId: number | null;
  onChoose?: (id: number | null) => void;
}>) {
  const rows = overviewClassRowsV1(classes, labels);
  return (
    <DeskCardV1 icon={School} title="Por turma" count={labels.length}>
      <Table>
        <Table.ScrollContainer className="pa-overview-classes">
          <Table.Content
            aria-label="Totais por turma"
            onRowAction={(key) => {
              const id = rows.find((row) => String(row.id) === String(key))?.id ?? null;
              if (id !== null) onChoose?.(id === selectedId ? null : id);
            }}
          >
            <Table.Header>
              <Table.Column id="class" isRowHeader>
                Turma
              </Table.Column>
              <Table.Column id="split">Contas</Table.Column>
              {columns.map(([key, label]) => (
                <Table.Column key={key} id={key} className="text-center">
                  {label}
                </Table.Column>
              ))}
            </Table.Header>
            <Table.Body>
              {rows.map((row) => (
                <Table.Row
                  key={row.id}
                  id={String(row.id)}
                  className="desk-line"
                  data-tone={row.id !== null && row.id === selectedId ? 'accent' : undefined}
                >
                  <Table.Cell>
                    <strong>{row.label}</strong>
                  </Table.Cell>
                  <Table.Cell>
                    <DeskSplitV1 parts={accountStateCountsV1(row.counts)} />
                  </Table.Cell>
                  {columns.map(([key]) => {
                    const value = row.counts[key];
                    return (
                      <Table.Cell key={key} className="text-center">
                        <DeskValueV1 tone={value > 0 ? attention[key] : undefined}>
                          {value.toLocaleString('pt-BR')}
                        </DeskValueV1>
                      </Table.Cell>
                    );
                  })}
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </DeskCardV1>
  );
}
