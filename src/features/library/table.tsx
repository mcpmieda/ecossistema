import type { ReactNode } from 'react';
import { Checkbox, Table } from '@heroui/react';

export type Column<T> = { id: string; label: string; render: (row: T) => ReactNode };

function Tick({ label }: Readonly<{ label: string }>) {
  return (
    <Checkbox slot="selection" aria-label={label}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  );
}

/**
 * A compact table: a row opens its detail; with `selected`, a box on each row (and "all" on top)
 * picks rows for the actions above the table.
 */
export function DataTable<T>({
  label,
  columns,
  rows,
  rowKey,
  selected,
  onSelect,
  onOpen,
  empty = 'Nada por aqui.',
}: Readonly<{
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  selected?: ReadonlySet<string>;
  onSelect?: (keys: Set<string>) => void;
  onOpen?: (row: T) => void;
  empty?: string;
}>) {
  if (rows.length === 0) return <p className="py-3 text-sm text-muted">{empty}</p>;
  const keyed = new Map(rows.map((row) => [String(rowKey(row)), row]));
  return (
    <Table className="lib-table">
      <Table.ScrollContainer className="max-w-full overflow-x-auto">
        <Table.Content
          aria-label={label}
          selectionMode={onSelect ? 'multiple' : 'none'}
          selectedKeys={selected}
          onSelectionChange={(keys) => {
            // Rows marked in another table of the same panel stay marked.
            const mine = keys === 'all' ? [...keyed.keys()] : [...keys].map(String);
            const others = [...(selected ?? [])].filter((key) => !keyed.has(key));
            onSelect?.(new Set([...others, ...mine]));
          }}
          onRowAction={onOpen ? (key) => onOpen(keyed.get(String(key))!) : undefined}
        >
          <Table.Header>
            {[
              ...(onSelect
                ? [
                    <Table.Column key="pick" id="pick" className="lib-table__pick">
                      <Tick label="Selecionar todos" />
                    </Table.Column>,
                  ]
                : []),
              ...columns.map((column, index) => (
                <Table.Column key={column.id} id={column.id} isRowHeader={index === 0}>
                  {column.label}
                </Table.Column>
              )),
            ]}
          </Table.Header>
          <Table.Body>
            {[...keyed].map(([key, row]) => (
              <Table.Row key={key} id={key}>
                {[
                  ...(onSelect
                    ? [
                        <Table.Cell key="pick">
                          <Tick label="Selecionar" />
                        </Table.Cell>,
                      ]
                    : []),
                  ...columns.map((column) => (
                    <Table.Cell key={column.id}>{column.render(row)}</Table.Cell>
                  )),
                ]}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}
