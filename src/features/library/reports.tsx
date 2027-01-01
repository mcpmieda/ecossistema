import { useEffect, useState } from 'react';
import { Button } from '@heroui/react';
import {
  BookOpen,
  BookUp,
  CalendarRange,
  CircleX,
  FileSpreadsheet,
  FileText,
  MapPin,
  TriangleAlert,
  Trophy,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import type { ReportRow } from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../shared/ui/desk-v1';
import { errorText, useLoad } from './api';
import { toExcel, toPdf, type Table } from './files';
import { Section } from './find';
import { DataTable } from './table';
import { Field, formatDate, Held, Problem, todayIso, useLibrary } from './ui';

const REPORTS = [
  { id: 'ativos', name: 'Empréstimos em aberto', icon: BookUp },
  { id: 'atrasados', name: 'Empréstimos atrasados', icon: TriangleAlert },
  { id: 'periodo', name: 'Empréstimos no período', icon: CalendarRange, period: true },
  { id: 'mais-emprestados', name: 'Livros mais emprestados', icon: Trophy, period: true, top: 30 },
  { id: 'leitores', name: 'Leitores que mais leem', icon: Trophy, period: true, top: 30 },
  { id: 'didaticos-turma', name: 'Didáticos por turma', icon: UsersRound },
  { id: 'didaticos-titulo', name: 'Didáticos por livro', icon: BookOpen },
  { id: 'local', name: 'Acervo por local', icon: MapPin },
  { id: 'perdidos', name: 'Livros perdidos', icon: CircleX },
] as const satisfies readonly {
  id: string;
  name: string;
  icon: LucideIcon;
  period?: true;
  /** Only the first ones, as the server gives them. */
  top?: number;
}[];
type ReportId = (typeof REPORTS)[number]['id'];

/** What a number says when it is not zero. */
const TONES: Record<string, DeskToneV1> = {
  Faltam: 'warning',
  Sumiram: 'warning',
  Perdidos: 'danger',
  Atrasados: 'danger',
};

/** 31-01-2026: a file's name takes no slashes. */
const fileDate = (iso: string) => formatDate(iso).replaceAll('/', '-');

/** The first day of the year, which in January and February is still the one before: no classes have begun. */
const yearStart = () => {
  const [year, month] = todayIso().split('-').map(Number);
  return `${month! > 2 ? year! : year! - 1}-01-01`;
};
/** Relatórios: compact rows, ready for Excel or PDF (spec §9.2). */
export function ReportsSection() {
  const { version } = useLibrary();
  const [report, setReport] = useState<ReportId>('ativos');
  const [from, setFrom] = useState(yearStart);
  const [to, setTo] = useState(todayIso());
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState<'excel' | 'pdf' | null>(null);
  const chosen = REPORTS.find((item) => item.id === report)!;
  const dated = 'period' in chosen;
  // A year being typed is 0002, 0020, 0202: asked only when whole, a moment after the last digit.
  const whole = from >= '2000' && to >= '2000';
  const [asked, setAsked] = useState({ from, to });
  const valid = whole && from <= to;
  useEffect(() => {
    if (!valid) return;
    const timer = window.setTimeout(() => setAsked({ from, to }), 400);
    return () => window.clearTimeout(timer);
  }, [valid, from, to]);
  const days = dated ? `?from=${asked.from}&to=${asked.to}` : '';
  const { data, error, loading, held } = useLoad<ReportRow[]>(
    `reports/${report}${days}`,
    version,
    true,
  );
  const rows = data ?? [];
  // On paper and in the file's name too: which days, and that it is not the whole list.
  const heading = [
    chosen.name,
    'top' in chosen && `(${chosen.top} primeiros)`,
    dated && `${fileDate(asked.from)} a ${fileDate(asked.to)}`,
  ]
    .filter(Boolean)
    .join(' ');
  const save = async (kind: 'excel' | 'pdf', write: (table: Table) => Promise<void>) => {
    setProblem(null);
    setSaving(kind);
    try {
      await write({ title: heading, rows });
    } catch (error_) {
      setProblem(errorText(error_));
    } finally {
      setSaving(null);
    }
  };
  return (
    <Section
      icon={FileText}
      title="Relatórios"
      note={chosen.name}
      choices={
        <>
          <DeskGroupV1>
            <DeskChoiceV1<ReportId>
              vertical
              label="Relatório"
              value={report}
              onChange={(next) => {
                setProblem(null);
                setReport(next);
              }}
              items={REPORTS.map(({ id, name, icon: Icon }) => ({
                id,
                label: name,
                icon: <Icon aria-hidden />,
              }))}
            />
          </DeskGroupV1>
          {dated && (
            <DeskGroupV1>
              <div className="lib-due">
                <Field label="De" type="date" value={from} onChange={setFrom} />
                <Field label="Até" type="date" value={to} onChange={setTo} />
              </div>
              {whole && from > to && <Problem message="A data inicial vem depois da final." />}
            </DeskGroupV1>
          )}
          <DeskGroupV1>
            <div className="desk-buttons">
              <Button
                size="sm"
                variant="secondary"
                isDisabled={!rows.length || held}
                isPending={saving === 'excel'}
                onPress={() => void save('excel', toExcel)}
              >
                <FileSpreadsheet className="size-4" /> Excel
              </Button>
              <Button
                size="sm"
                variant="secondary"
                isDisabled={!rows.length || held}
                isPending={saving === 'pdf'}
                onPress={() => void save('pdf', toPdf)}
              >
                <FileText className="size-4" /> PDF
              </Button>
            </div>
          </DeskGroupV1>
        </>
      }
    >
      <Problem message={error} retry />
      <Problem message={problem} />
      <DeskCardV1
        icon={chosen.icon}
        title={chosen.name}
        count={data && !held ? rows.length : null}
        note={'top' in chosen && `Os ${chosen.top} primeiros`}
        reading={loading || held}
      >
        {loading && <DeskLinesSkeletonV1 lines={12} />}
        {data && (
          <Held held={held}>
            <DataTable<ReportRow>
              key={report}
              label={chosen.name}
              className="lib-report"
              rows={rows}
              rowKey={(_, index) => index}
              columns={Object.keys(rows[0] ?? {}).map((key) => ({
                id: key,
                label: key,
                render: (row) => {
                  const value = row[key] ?? '—';
                  if (typeof value !== 'number')
                    return (
                      <span className={key === 'Código' ? 'lib-code' : 'lib-report__text'}>
                        {value}
                      </span>
                    );
                  return (
                    <DeskValueV1 tone={value > 0 ? TONES[key] : undefined}>
                      {value.toLocaleString('pt-BR')}
                    </DeskValueV1>
                  );
                },
              }))}
              empty="Sem linhas."
            />
          </Held>
        )}
      </DeskCardV1>
    </Section>
  );
}
