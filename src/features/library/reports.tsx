import { useState } from 'react';
import { Button, Card } from '@heroui/react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import type { ReportRow } from '../../../shared/library/library';
import { errorText, useLoad } from './api';
import { toExcel, toPdf } from './files';
import { DataTable } from './table';
import { Choice, Field, Held, Loading, Problem, todayIso } from './ui';

const REPORTS = [
  { id: 'local', name: 'Acervo por local' },
  { id: 'situacao', name: 'Acervo por situação' },
  { id: 'ativos', name: 'Empréstimos em aberto' },
  { id: 'atrasados', name: 'Empréstimos atrasados' },
  { id: 'periodo', name: 'Empréstimos no período', period: true },
  { id: 'mais-emprestados', name: 'Livros mais emprestados', period: true },
  { id: 'leitores', name: 'Leitores que mais leem', period: true },
  { id: 'didaticos-turma', name: 'Didáticos por turma' },
  { id: 'didaticos-titulo', name: 'Didáticos por livro' },
  { id: 'perdidos', name: 'Livros perdidos' },
];

/** Relatórios: compact rows, ready for Excel or PDF (spec §9.2). */
export function ReportsSection() {
  const [report, setReport] = useState('ativos');
  const [from, setFrom] = useState(`${todayIso().slice(0, 4)}-01-01`);
  const [to, setTo] = useState(todayIso());
  const [problem, setProblem] = useState<string | null>(null);
  const chosen = REPORTS.find((item) => item.id === report)!;
  const query = chosen.period ? `?from=${from}&to=${to}` : '';
  const { data, error, loading, held } = useLoad<ReportRow[]>(`reports/${report}${query}`, 0, true);
  const rows = data ?? [];
  const table = { title: chosen.name, rows };
  const save = (write: (value: typeof table) => Promise<void>) =>
    write(table).catch((error_: unknown) => setProblem(errorText(error_)));
  const columns = Object.keys(rows[0] ?? {}).map((key) => ({
    id: key,
    label: key,
    render: (row: ReportRow) => row[key] ?? '—',
  }));
  return (
    <Card className="lib-card">
      <Card.Content className="grid gap-2">
        <div className="lib-toolbar">
          <Choice
            label="Relatório"
            items={REPORTS}
            value={report}
            onChange={(value) => value && setReport(value)}
          />
          {chosen.period && (
            <>
              <Field
                label="De"
                type="date"
                value={from}
                onChange={setFrom}
                className="lib-form__date"
              />
              <Field
                label="Até"
                type="date"
                value={to}
                onChange={setTo}
                className="lib-form__date"
              />
            </>
          )}
          <span className="lib-toolbar__end">
            <Button
              variant="secondary"
              isDisabled={!rows.length}
              onPress={() => void save(toExcel)}
            >
              <FileSpreadsheet className="size-4" /> Excel
            </Button>
            <Button variant="secondary" isDisabled={!rows.length} onPress={() => void save(toPdf)}>
              <FileText className="size-4" /> PDF
            </Button>
          </span>
        </div>
        <Problem message={error ?? problem} />
        {loading && !data ? (
          <Loading />
        ) : (
          <Held held={held}>
            <DataTable
              label={chosen.name}
              rows={rows}
              rowKey={(row) => JSON.stringify(row)}
              columns={columns}
              empty="Sem linhas."
            />
          </Held>
        )}
      </Card.Content>
    </Card>
  );
}
