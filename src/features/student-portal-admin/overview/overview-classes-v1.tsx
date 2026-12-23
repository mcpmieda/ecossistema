import { Chip, Table } from '@heroui/react';
import type { AdminReadResponseV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';

type OverviewV2 = Extract<AdminReadResponseV2, { state: 'overview' }>;
type ClassRowV1 = OverviewV2['classes'][number];
export type ClassLabelV1 = Readonly<{ id: number; label: string }>;

const ZERO_COUNTS_V1: ClassRowV1['counts'] = {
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

/** Every class with its label, in school order. */
export function overviewClassRowsV1(
  classes: readonly ClassRowV1[],
  labels: readonly ClassLabelV1[],
) {
  const counts = new Map(classes.map((row) => [row.classId, row.counts]));
  // A class in the catalog with no student still shows, with zeros.
  return labels
    .map(({ id, label }) => ({ id, label, counts: counts.get(id) ?? ZERO_COUNTS_V1 }))
    .sort((a, b) => collator.compare(a.label, b.label));
}

const columns = [
  ['accounts', 'Alunos'],
  ['withoutCard', 'Sem cartão'],
  ['active', 'Contas ativas'],
  ['pendingActivation', '1º acesso pendente'],
  ['resetRequired', 'Senha a redefinir'],
  ['blocked', 'Bloqueadas'],
  ['validSessions', 'Sessões ativas'],
] as const;
/** Numbers that ask for the school's attention get a colour; the rest stay plain. */
const attention: Partial<Record<(typeof columns)[number][0], 'warning' | 'danger'>> = {
  withoutCard: 'warning',
  pendingActivation: 'warning',
  resetRequired: 'warning',
  blocked: 'danger',
};

/** All classes read in the same school summary: no tabs, one request. */
export function OverviewClassesV1({
  classes,
  labels,
}: Readonly<{ classes: readonly ClassRowV1[]; labels: readonly ClassLabelV1[] }>) {
  return (
    <section className="pa-overview-classes pa-rise" aria-labelledby="pa-overview-classes-title">
      <h3 id="pa-overview-classes-title">Por turma</h3>
      <Table>
        <Table.ScrollContainer className="max-w-full overflow-x-auto">
          <Table.Content aria-label="Totais por turma" className="min-w-[640px]">
            <Table.Header>
              <Table.Column id="class" isRowHeader>
                Turma
              </Table.Column>
              {columns.map(([key, label]) => (
                <Table.Column key={key} id={key} className="text-end">
                  {label}
                </Table.Column>
              ))}
            </Table.Header>
            <Table.Body
              items={overviewClassRowsV1(classes, labels)}
              renderEmptyState={() => 'Nenhuma turma com alunos.'}
            >
              {(row) => (
                <Table.Row id={row.id}>
                  <Table.Cell>
                    <span className="font-semibold">{row.label}</span>
                  </Table.Cell>
                  {columns.map(([key]) => {
                    const value = row.counts[key];
                    const color = value > 0 ? attention[key] : undefined;
                    return (
                      <Table.Cell key={key} className="text-end tabular-nums">
                        {color ? (
                          <Chip size="sm" variant="soft" color={color}>
                            {value.toLocaleString('pt-BR')}
                          </Chip>
                        ) : (
                          value.toLocaleString('pt-BR')
                        )}
                      </Table.Cell>
                    );
                  })}
                </Table.Row>
              )}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </section>
  );
}
