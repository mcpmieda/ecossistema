import './relational-current-audit-page-v2.css';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, Skeleton } from '@heroui/react';
import {
  CircleX,
  CloudOff,
  FileSpreadsheet,
  LockKeyhole,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import type { GradebookImportDiagnosticsAuditRecordV1 } from '../../../../shared/gradebook-contracts/imports/import-diagnostics-v1';
import { comparePtBrNumericLabelsV1 } from '../../../../shared/gradebook-contracts/string-order-v1';
import { PT_BR_COLLATOR_V1 } from '../../../../shared/locale-format-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskLinesSkeletonV1,
  DeskPanelV1,
  DeskStatV1,
  DeskV1,
  DeskValueV1,
} from '../../../shared/ui/desk-v1';
import { listGradebookImportDiagnosticsAuditV1 } from '../import/import-diagnostics-client-v1';
import { publishAuditPendingV1 } from '../../../platform/audit-pending-v1';
import { cellMeaningV1 } from './cell-meaning-v1';

type LoadState = 'loading' | 'ready' | 'empty' | 'not-authorized' | 'unavailable';
type Finding = GradebookImportDiagnosticsAuditRecordV1;

/** One page of the API; the screen reads every page so each problem shows its real count. */
const PAGE_SIZE = 200;
const MAX_PAGES = 25;
/** Rows drawn per problem before "Mostrar mais". */
const ROWS_STEP = 100;

/** The problem's name, the one line that says how the teacher fixes it and, when it is not a
 * cell's value, what was found. Unknown codes fall back to their message. */
const PROBLEMS: Readonly<Record<string, readonly [label: string, hint: string, found?: string]>> = {
  'wrong-year': ['Ano errado', 'Planilha com outro ano em CONFIGURAÇÃO. Nada foi lançado.'],
  'header-mismatch': [
    'Cabeçalho trocado',
    'O cabeçalho da guia não bate com o nome da guia. A turma não foi lançada.',
  ],
  'student-name-mismatch': [
    'Aluno trocado',
    'O nome na planilha não bate com a lista de alunos. As notas do aluno não foram lançadas.',
    'Nome na planilha',
  ],
  'offer-owned-elsewhere': [
    'Planilha repetida',
    'A turma/disciplina já vem de outra planilha da pasta e não foi lançada daqui. Apague ou tire da pasta a que não vale.',
    'Já vem de',
  ],
  'class-move-review': [
    'Troca de turma a conferir',
    'A Relação tem troca de turma com dúvida e não foi lançada. Confirme os pares na importação manual da Relação.',
    'Troca',
  ],
  'student-not-in-relation': [
    'Aluno fora da lista',
    'O aluno está na planilha, mas não na lista de alunos do sistema. As notas dele não foram lançadas.',
    'Nome na planilha',
  ],
  'activity-without-description': [
    'Atividade sem descrição',
    'Notas numa coluna sem descrição. A coluna não foi lançada.',
  ],
  'activity-without-maximum': [
    'Atividade sem máximo',
    'Notas numa coluna sem máximo. A coluna não foi lançada.',
  ],
  'above-maximum': ['Nota acima do máximo', 'A nota e o resultado do aluno não foram lançados.'],
  'qualitative-maxima-over-ceiling': [
    'Máximos acima do qualitativo',
    'A soma dos máximos das atividades passa do qualitativo. Distribua os máximos corretamente. Os resultados não foram lançados.',
  ],
  'qualitative-over-ceiling': [
    'Qualitativo estourado',
    'A soma das atividades do aluno passa do qualitativo. O resultado não foi lançado.',
  ],
  'recovery-above-maximum': [
    'Recuperação acima do máximo',
    'A recuperação e o resultado final não foram lançados.',
  ],
  'work-without-weight': [
    'Trabalho sem peso',
    'Nota de trabalho com o bloco desligado. O resultado não foi lançado.',
  ],
  'one-assessment-mode': [
    'AV2 em modo 1 avaliação',
    'Nota na AV2 com a guia em 1 avaliação. O resultado não foi lançado.',
  ],
  'manual-term-result': [
    'Média digitada',
    'Média digitada à mão no lugar da fórmula. Não foi lançada.',
  ],
  'invalid-text': ['Texto no lugar de nota', 'A nota e o resultado do aluno não foram lançados.'],
  'negative-grade': ['Nota negativa', 'A nota e o resultado do aluno não foram lançados.'],
  'invalid-precision': ['Casas decimais', 'A nota e o resultado do aluno não foram lançados.'],
  'invalid-maximum': ['Máximo inválido', 'O máximo da atividade está vazio ou errado.'],
  'duplicate-student-number': ['Número repetido', 'Dois alunos com o mesmo número na guia.'],
  'grade-without-student': [
    'Nota sem aluno',
    'Nota numa linha sem nome ou número de aluno: não foi lançada. Confira a digitação ou a Relação da planilha.',
  ],
  'source-unavailable': [
    'Valor indisponível',
    'A planilha não guardou o valor. O anterior foi mantido.',
  ],
};

const isBlocking = (item: Finding) => item.severity === 'blocking-error';
/** How the desk tells a mark that was not launched from a warning. */
const NOT_LAUNCHED = { tone: 'danger', icon: CircleX, label: 'Não lançado' } as const;
const WARNING = { tone: 'warning', icon: TriangleAlert, label: 'Aviso' } as const;
const severity = (blocking: boolean) => (blocking ? NOT_LAUNCHED : WARNING);

function student(value: Finding): string | null {
  return value.studentNumber === undefined
    ? null
    : `${value.studentNumber}. ${value.studentName ?? 'Aluno não identificado'}`;
}

/** The field in words; a finding of no class is about the whole file. */
const where = (value: Finding): string | null =>
  value.fieldLabel ??
  cellMeaningV1(value.code, value.cellAddress) ??
  (value.classCode ? null : 'Planilha inteira');

/** A number keeps the point of the file's format; on screen it reads as in the spreadsheet. */
const found = (text: string) => (/^-?\d+\.\d+$/u.test(text) ? text.replace('.', ',') : text);

/** The table's columns, in reading order. A problem shows only the ones its findings fill. */
const COLUMNS: readonly {
  readonly id: string;
  readonly label: string;
  readonly cell: (value: Finding) => ReactNode;
}[] = [
  { id: 'class', label: 'Turma', cell: (value) => value.classCode },
  { id: 'subject', label: 'Componente', cell: (value) => value.subject },
  { id: 'term', label: 'Trimestre', cell: (value) => value.period },
  { id: 'student', label: 'Aluno', cell: student },
  {
    id: 'where',
    label: 'Onde',
    cell: (value) => {
      const place = where(value);
      if (!value.cause) return place;
      return (
        <>
          {place}
          <small>{value.cause}</small>
        </>
      );
    },
  },
  {
    id: 'value',
    label: 'Valor',
    cell: (value) =>
      value.foundValue ? (
        <DeskValueV1 tone={severity(isBlocking(value)).tone}>{found(value.foundValue)}</DeskValueV1>
      ) : null,
  },
  {
    id: 'cell',
    label: 'Célula',
    cell: ({ sheetName, cellAddress }) =>
      sheetName || cellAddress ? (
        <DeskValueV1 tone="neutral">
          {[sheetName, cellAddress].filter(Boolean).join('!')}
        </DeskValueV1>
      ) : null,
  },
];

function teacher(fileName: string): string {
  return fileName.replace(/\.(xlsb|xlsx|xlsm|xls)$/iu, '');
}

interface Problem {
  readonly code: string;
  readonly label: string;
  readonly hint: string | null;
  /** The header of what was found. */
  readonly found: string | undefined;
  readonly blocking: boolean;
  readonly items: readonly Finding[];
}

/** The findings under each code or file, in the order they come. */
function groupBy(items: readonly Finding[], key: 'code' | 'fileName') {
  const groups = new Map<string, Finding[]>();
  for (const item of items) {
    const list = groups.get(item[key]);
    if (list) list.push(item);
    else groups.set(item[key], [item]);
  }
  return [...groups];
}

/** Blocking problems first, then the larger groups. */
function groupByProblem(items: readonly Finding[]): readonly Problem[] {
  return groupBy(items, 'code')
    .map(([code, list]) => {
      const [label, hint, foundLabel] = (Object.hasOwn(PROBLEMS, code) && PROBLEMS[code]) || [code];
      // Each place is built once, not twice per comparison.
      const sorted = list
        .map((item) => ({
          item,
          place: [item.classCode, item.subject, item.period, student(item), where(item)]
            .filter(Boolean)
            .join(' · '),
        }))
        .sort(
          (left, right) =>
            PT_BR_COLLATOR_V1.compare(left.item.fileName, right.item.fileName) ||
            comparePtBrNumericLabelsV1(left.place, right.place),
        )
        .map(({ item }) => item);
      return {
        code,
        label,
        hint: hint ?? list[0]?.message ?? null,
        found: foundLabel,
        blocking: list.some(isBlocking),
        items: sorted,
      };
    })
    .sort(
      (left, right) =>
        Number(right.blocking) - Number(left.blocking) || right.items.length - left.items.length,
    );
}

/** Nothing to list, and why: all is well, or it could not be read. */
function StateCard({
  state,
  year,
  onRetry,
}: Readonly<{
  state: 'empty' | 'not-authorized' | 'unavailable';
  year: number | null;
  onRetry: () => void;
}>) {
  const [tone, Icon, title, text] = (
    {
      'not-authorized': [
        'warning',
        LockKeyhole,
        'Acesso não autorizado',
        'Sua sessão não pode consultar a Auditoria.',
      ],
      unavailable: [
        'danger',
        CloudOff,
        'Auditoria indisponível',
        'Não foi possível ler os problemas agora.',
      ],
      empty: [
        'success',
        ShieldCheck,
        'Nenhum problema nas planilhas',
        `As planilhas de ${year ?? 'este ano'} estão sem pendências.`,
      ],
    } as const
  )[state];
  return (
    <div
      className="desk-card audit-state"
      data-tone={tone}
      role={state === 'empty' ? undefined : 'alert'}
    >
      <span aria-hidden="true">
        <Icon size={30} strokeWidth={1.75} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {state === 'unavailable' ? (
        <Button size="sm" variant="secondary" onPress={onRetry}>
          Tentar novamente
        </Button>
      ) : null}
    </div>
  );
}

/** One problem: a line per finding under the spreadsheet it is in. The roles stay said because a
 * narrow page lays the lines out as a grid. */
function ProblemCard({ problem }: Readonly<{ problem: Problem }>) {
  const [shown, setShown] = useState(ROWS_STEP);
  const columns = COLUMNS.filter(({ cell }) => problem.items.some((item) => cell(item)));
  const { tone, icon } = severity(problem.blocking);
  let room = shown;
  return (
    <div className="audit-view">
      <DeskCardV1
        icon={icon}
        tone={tone}
        title={problem.label}
        count={problem.items.length}
        note={problem.hint}
      >
        <div className="table-root table-root--primary">
          <div
            className="table__scroll-container desk-scroll"
            tabIndex={0}
            role="region"
            aria-label={`Rolagem: ${problem.label}`}
          >
            <table role="table" className="table__content audit-table" aria-label={problem.label}>
              <thead role="rowgroup" className="table__header">
                <tr role="row">
                  {columns.map(({ id, label }) => (
                    <th key={id} role="columnheader" scope="col" className="table__column">
                      {id === 'value' ? (problem.found ?? label) : label}
                    </th>
                  ))}
                </tr>
              </thead>
              {groupBy(problem.items, 'fileName').map(([fileName, items]) => {
                const lines = items.slice(0, room);
                room -= lines.length;
                return lines.length === 0 ? null : (
                  <tbody key={fileName} role="rowgroup" className="table__body">
                    <tr role="row" className="audit-file">
                      <th role="rowheader" scope="rowgroup" colSpan={columns.length}>
                        <span>
                          <FileSpreadsheet size={14} aria-hidden="true" />
                          <span title={fileName}>{teacher(fileName)}</span>
                          <span className="desk-count">{items.length}</span>
                        </span>
                      </th>
                    </tr>
                    {lines.map((item) => (
                      <tr
                        key={item.id}
                        role="row"
                        className="table__row desk-line"
                        data-tone={severity(isBlocking(item)).tone}
                      >
                        {columns.map(({ id, cell }, index) => (
                          <td
                            key={id}
                            role="cell"
                            className={`table__cell${columns[index - 1]?.id === 'class' ? ' desk-line__lead' : ''}`}
                            data-cell={id}
                            style={{ gridArea: id }}
                          >
                            {cell(item)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                );
              })}
            </table>
            {problem.items.length > shown ? (
              <div className="audit-more">
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => setShown((value) => value + ROWS_STEP)}
                >
                  Mostrar mais ({problem.items.length - shown})
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </DeskCardV1>
    </div>
  );
}

const aborted = (cause: unknown) => cause instanceof DOMException && cause.name === 'AbortError';

/**
 * The current problems of the year's spreadsheets, one problem at a time. Read only: the teacher
 * fixes the spreadsheet and the next import (automatic or manual) clears the problem.
 */
export function RelationalCurrentAuditPageV2() {
  const year = useGradebookYear()?.year ?? null;
  const [state, setState] = useState<LoadState>('loading');
  const [items, setItems] = useState<readonly Finding[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [stale, setStale] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  const load = useCallback(
    async (background = false) => {
      requestRef.current?.abort();
      if (year === null) {
        setState('loading');
        return;
      }
      const controller = new AbortController();
      requestRef.current = controller;
      if (!background) setState('loading');
      const fail = () => {
        if (background) setStale(true);
        else setState('unavailable');
        return false;
      };
      try {
        // By id: an import that lands between two pages moves findings onto the next one.
        const all = new Map<number, Finding>();
        let offset: number | null = 0;
        let pages = 0;
        while (offset !== null && pages < MAX_PAGES) {
          const response = await listGradebookImportDiagnosticsAuditV1(
            { academicYear: year, limit: PAGE_SIZE, offset },
            controller.signal,
          );
          if (controller.signal.aborted) return;
          if (response.state === 'not-authorized') {
            setItems([]);
            setState('not-authorized');
            return false;
          }
          if (response.state !== 'ready') return fail();
          for (const item of response.items) all.set(item.id, item);
          offset = response.nextOffset;
          pages += 1;
        }
        setItems([...all.values()]);
        setTruncated(offset !== null);
        if (offset === null) publishAuditPendingV1(year, all.size);
        setState(all.size === 0 ? 'empty' : 'ready');
        setStale(false);
        return true;
      } catch (cause) {
        if (!aborted(cause)) return fail();
      }
    },
    [year],
  );

  useEffect(() => {
    void load();
    return () => requestRef.current?.abort();
  }, [load]);

  useLiveRefreshV1(() => load(true), {
    enabled: year !== null,
    canRefresh: () => state !== 'loading',
  });

  const problems = useMemo(() => groupByProblem(items), [items]);
  const active = problems.find(({ code }) => code === selected) ?? problems[0];
  const files = new Set(items.map((item) => item.fileName)).size;
  const reading = state === 'loading';
  const listed = state === 'ready' || state === 'empty';
  // While another year is read, the findings of the last one are not its count.
  const shown = listed ? items : [];
  const blocking = shown.filter(isBlocking).length;

  return (
    <DeskV1
      panel={
        <DeskPanelV1
          icon={ShieldAlert}
          title="Auditoria"
          note={[year ?? '—', state === 'ready' && `${files} planilha${files === 1 ? '' : 's'}`]
            .filter(Boolean)
            .join(' · ')}
        >
          {listed || reading ? (
            <ul className="desk-stats audit-sum" aria-label="Problemas por gravidade">
              {[
                { ...NOT_LAUNCHED, count: blocking },
                { ...WARNING, count: shown.length - blocking },
              ].map(({ count, ...look }) => (
                <DeskStatV1
                  key={look.tone}
                  {...look}
                  tone={count ? look.tone : 'neutral'}
                  value={listed ? count : '–'}
                  share={count && count / shown.length}
                />
              ))}
            </ul>
          ) : null}
          {reading ? (
            <div className="desk-group">
              <Skeleton className="audit-problems__wait" />
            </div>
          ) : null}
          {state === 'ready' && active ? (
            <div className="desk-group audit-problems">
              <DeskChoiceV1
                vertical
                label="Tipos de problema"
                value={active.code}
                onChange={setSelected}
                items={problems.map(({ code, label, blocking: held, items: findings }) => {
                  const { tone, icon: Icon } = severity(held);
                  return {
                    id: code,
                    label,
                    icon: <Icon data-tone={tone} aria-hidden="true" />,
                    count: findings.length,
                  };
                })}
              />
            </div>
          ) : null}
          <LiveReadNoticeV1 failed={stale && listed} />
        </DeskPanelV1>
      }
      under={
        state === 'ready' ? (
          <p className="audit-tip">
            Corrija na planilha: a próxima importação tira o problema da lista.
            {truncated &&
              ` Mostrando os primeiros ${(PAGE_SIZE * MAX_PAGES).toLocaleString('pt-BR')} problemas.`}
          </p>
        ) : null
      }
    >
      {reading ? (
        <DeskCardV1 icon={ShieldAlert} title="Problemas nas planilhas" reading>
          <DeskLinesSkeletonV1 />
        </DeskCardV1>
      ) : null}
      {state === 'ready' && active ? <ProblemCard key={active.code} problem={active} /> : null}
      {reading || state === 'ready' ? null : (
        <StateCard state={state} year={year} onRetry={() => void load()} />
      )}
    </DeskV1>
  );
}
