import { type ComponentProps, type ReactNode } from 'react';
import { Checkbox, Table } from '@heroui/react';
import { SearchX } from 'lucide-react';
import { DeskEmptyV1, type DeskToneV1 } from '../../shared/ui/desk-v1';
import { useRowsV1 } from '../../shared/ui/near-screen-v1';

export type Column<T> = {
  id: string;
  label: string;
  render: (row: T) => ReactNode;
  /** On all its cells: `desk-extra` leaves it out where the page is narrow. */
  className?: string;
};

/** A box to tick and, beside it, what it is about. */
export function Tick({
  children,
  ...box
}: Readonly<Omit<ComponentProps<typeof Checkbox>, 'children'> & { children?: ReactNode }>) {
  return (
    <Checkbox {...box}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        {children}
      </Checkbox.Content>
    </Checkbox>
  );
}

/**
 * A dense table: a row opens its detail; with `selected`, a box on each row (and "all" on top)
 * picks rows for the actions over them.
 */
export function DataTable<T>({
  label,
  className = '',
  columns,
  rows,
  rowKey,
  tone,
  selected,
  onSelect,
  onOpen,
  empty = 'Nada por aqui.',
}: Readonly<{
  label: string;
  className?: string;
  columns: Column<T>[];
  rows: readonly T[];
  rowKey: (row: T, index: number) => string | number;
  /** The colour of what a row means. */
  tone?: (row: T) => DeskToneV1 | undefined;
  selected?: ReadonlySet<string>;
  onSelect?: (keys: Set<string>) => void;
  onOpen?: (row: T) => void;
  empty?: string;
}>) {
  const { drawn, more } = useRowsV1(rows);
  if (rows.length === 0) return <DeskEmptyV1 icon={SearchX}>{empty}</DeskEmptyV1>;
  const keyed = new Map(drawn.map((row, index) => [String(rowKey(row, index)), row]));
  return (
    <Table className={`lib-table ${className}`}>
      <Table.ScrollContainer className="desk-scroll">
        <Table.Content
          aria-label={label}
          selectionMode={onSelect ? 'multiple' : 'none'}
          selectedKeys={selected}
          onSelectionChange={(keys) => {
            // "All" is the whole list, drawn or not; rows marked in another table stay marked.
            const mine = new Set(rows.map((row, index) => String(rowKey(row, index))));
            const next = keys === 'all' ? [...mine] : [...keys].map(String);
            onSelect?.(new Set([...(selected ?? [])].filter((key) => !mine.has(key)).concat(next)));
          }}
          onRowAction={onOpen ? (key) => onOpen(keyed.get(String(key))!) : undefined}
        >
          <Table.Header>
            {[
              ...(onSelect
                ? [
                    <Table.Column key="pick" id="pick" className="lib-table__pick">
                      <Tick slot="selection" aria-label="Selecionar todos" />
                    </Table.Column>,
                  ]
                : []),
              ...columns.map((column, index) => (
                <Table.Column
                  key={column.id}
                  id={column.id}
                  isRowHeader={index === 0}
                  className={column.className}
                >
                  {column.label}
                </Table.Column>
              )),
            ]}
          </Table.Header>
          <Table.Body>
            {[...keyed].map(([key, row]) => (
              <Table.Row key={key} id={key} className="desk-line" data-tone={tone?.(row)}>
                {[
                  ...(onSelect
                    ? [
                        <Table.Cell key="pick">
                          <Tick slot="selection" aria-label="Selecionar" />
                        </Table.Cell>,
                      ]
                    : []),
                  ...columns.map((column, index) => (
                    <Table.Cell
                      key={column.id}
                      className={index === 0 ? 'desk-line__lead' : column.className}
                    >
                      {column.render(row)}
                    </Table.Cell>
                  )),
                ]}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
        {more}
      </Table.ScrollContainer>
    </Table>
  );
}
