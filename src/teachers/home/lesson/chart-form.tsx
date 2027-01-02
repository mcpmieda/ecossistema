import { Button, Input, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import {
  CHART_NAME_V1,
  CHART_ROWS_V1,
  chartWrongV1,
  numberToldV1,
  type ChartKindV1,
  type ChartV1,
} from '../../../../shared/teachers/charts-v1';
import { MadePreview } from './made-preview';

const KINDS: readonly { id: ChartKindV1; label: string }[] = [
  { id: 'bars', label: 'Barras' },
  { id: 'line', label: 'Linha' },
  { id: 'pie', label: 'Setores' },
  { id: 'pictures', label: 'Pictograma' },
];
/** "1.250,5" and "1250.5" are the same number; null is of what is none. */
export function numberIn(text: string): number | null {
  const plain = text.trim().replace(/^R\$\s*/u, '');
  const isPointed = plain.includes(',') || /^-?\d{1,3}(?:\.\d{3})+$/u.test(plain);
  const said = isPointed ? plain.replaceAll('.', '').replace(',', '.') : plain;
  return /^-?\d+(?:\.\d+)?$/u.test(said) ? Number(said) : null;
}
type Row = { id: number; name: string; value: string };
const EMPTY: ChartV1 = { kind: 'bars', title: '', unit: '', rows: [], hasValues: true };
/** A chart by its numbers, which the teacher sees and changes before it goes in the sheet. */
export function ChartForm({
  chart = EMPTY,
  verb,
  isBusy,
  onChart,
}: Readonly<{
  chart?: ChartV1;
  verb: string;
  isBusy: boolean;
  onChart: (chart: ChartV1) => void;
}>) {
  const [rows, setRows] = useState<readonly Row[]>(() => {
    const some = chart.rows.map(({ name, value }, id) => ({
      id,
      name,
      value: numberToldV1(value),
    }));
    return some.length ? some : [0, 1, 2].map((id) => ({ id, name: '', value: '' }));
  });
  const [{ kind, title, unit, hasValues }, setHow] = useState(chart);
  const change = (more: Partial<ChartV1>) => setHow((now) => ({ ...now, ...more }));
  const write = (id: number, more: Partial<Row>) =>
    setRows((all) => all.map((row) => (row.id === id ? { ...row, ...more } : row)));
  const add = () =>
    setRows((all) => [
      ...all,
      { id: Math.max(0, ...all.map(({ id }) => id)) + 1, name: '', value: '' },
    ]);
  // A line with nothing in it is none.
  const filled = rows.filter(({ name, value }) => name.trim() || value.trim());
  const odd = filled.find(({ name, value }) => !name.trim() || numberIn(value) === null);
  const made: ChartV1 = {
    kind,
    title: title.trim(),
    unit: unit.trim(),
    hasValues,
    rows: filled.flatMap(({ name, value }) => {
      const number = numberIn(value);
      return number === null || !name.trim() ? [] : [{ name: name.trim(), value: number }];
    }),
  };
  const missing = odd && (odd.name.trim() ? `Falta o número de ${odd.name}.` : 'Falta um nome.');
  const wrong = missing ?? chartWrongV1(made);
  return (
    <div className="ls-form">
      <ToggleButtonGroup
        aria-label="Tipo de gráfico"
        fullWidth
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[kind]}
        onSelectionChange={(keys) => change({ kind: ([...keys] as ChartKindV1[])[0] ?? kind })}
      >
        {KINDS.map(({ id, label }) => (
          <ToggleButton key={id} id={id}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <div className="ls-titled">
        <Input
          aria-label="Título do gráfico"
          placeholder="Título do gráfico"
          value={title}
          maxLength={120}
          onChange={({ target }) => change({ title: target.value })}
        />
        <Input
          aria-label="Unidade dos números"
          placeholder="Unidade (mm, R$)"
          value={unit}
          maxLength={30}
          onChange={({ target }) => change({ unit: target.value })}
        />
      </div>
      <ul className="ls-rows" aria-label="Números do gráfico">
        {rows.map(({ id, name, value }, at) => (
          <li key={id}>
            <Input
              aria-label={`Nome ${at + 1}`}
              placeholder="Nome"
              value={name}
              maxLength={CHART_NAME_V1}
              onChange={({ target }) => write(id, { name: target.value })}
            />
            <Input
              aria-label={`Número ${at + 1}`}
              placeholder="Número"
              inputMode="decimal"
              value={value}
              maxLength={20}
              onChange={({ target }) => write(id, { value: target.value })}
            />
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={`Tirar a linha ${at + 1}`}
              onPress={() => setRows((all) => all.filter((row) => row.id !== id))}
            >
              <X size={16} aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
      <div className="ls-chips">
        <Button
          size="sm"
          variant="secondary"
          isDisabled={rows.length >= CHART_ROWS_V1}
          onPress={add}
        >
          <Plus size={16} aria-hidden="true" />
          Mais uma linha
        </Button>
        <ToggleButton
          size="sm"
          isSelected={hasValues}
          onChange={(next) => change({ hasValues: next })}
        >
          Números no gráfico
        </ToggleButton>
      </div>
      {wrong ? null : <MadePreview made={{ is: 'chart', ...made }} label="Como fica o gráfico" />}
      {wrong && filled.length ? <output className="ls-told">{wrong}</output> : null}
      <Button fullWidth isDisabled={isBusy || wrong !== null} onPress={() => onChart(made)}>
        {verb}
      </Button>
    </div>
  );
}
