/*
 * A chart for the sheet of a lesson (BN-DEC-234), out of a table of numbers that the teacher sees: the page draws it, and
 * what is asked about it is of the same numbers.
 */
export const CHART_KINDS_V1 = ['bars', 'line', 'pie', 'pictures'] as const;
export type ChartKindV1 = (typeof CHART_KINDS_V1)[number];
export const CHART_ROWS_V1 = 14;
export const CHART_NAME_V1 = 40;
export type ChartRowV1 = { name: string; value: number };
export type ChartV1 = {
  kind: ChartKindV1;
  title: string;
  /** What the numbers are of: "alunos", "mm", "R$". */
  unit: string;
  rows: readonly ChartRowV1[];
  /** Whether each number is written beside what it is: without them, they are for the student to read. */
  hasValues: boolean;
};
const NUMBERS = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export const numberToldV1 = (value: number): string => NUMBERS.format(value);
/** What is wrong in a table, for it to be put right; null when it can be drawn. */
export function chartWrongV1({ kind, rows }: ChartV1): string | null {
  if (rows.length < 2) return 'O gráfico precisa de pelo menos duas linhas com número.';
  if (rows.length > CHART_ROWS_V1) return `O gráfico aceita até ${CHART_ROWS_V1} linhas.`;
  if (new Set(rows.map(({ name }) => name.trim().toLowerCase())).size !== rows.length)
    return 'Há duas linhas com o mesmo nome.';
  const isPart = kind === 'pie' || kind === 'pictures';
  if (isPart && rows.some(({ value }) => value < 0))
    return 'Setores e pictograma não mostram número negativo.';
  if (rows.every(({ value }) => !value)) return 'Todos os números são zero.';
  return null;
}
/** "Gráfico de barras: Chuva do mês. Janeiro 12 mm, fevereiro 8 mm." */
const CALLED = {
  bars: 'Gráfico de barras',
  line: 'Gráfico de linha',
  pie: 'Gráfico de setores',
  pictures: 'Pictograma',
} as const;
export function chartToldV1({ kind, title, unit, rows }: ChartV1): string {
  const each = rows.map(({ name, value }) => `${name} ${numberToldV1(value)}`).join('; ');
  return `${CALLED[kind]}${title && `, “${title}”`}${unit && ` (${unit})`}: ${each}`;
}
