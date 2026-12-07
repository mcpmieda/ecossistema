import './student-records-v1.css';
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Alert, Button, Checkbox, ProgressBar, SearchField } from '@heroui/react';
import { Printer } from 'lucide-react';
import type { StudentRecordsFailureV1 } from '../../../../shared/gradebook-contracts/records/student-records-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import { StudentRecordSheetV1, situationLabelV1, situationToneV1 } from './student-record-sheet-v1';
import { useStudentRecordsV1, type StudentSheetV1 } from './use-student-records-v1';

const FAILURE_V1: Record<StudentRecordsFailureV1, string> = {
  'invalid-request': 'A leitura não pôde ser concluída. Atualize a tela e tente de novo.',
  'not-authorized': 'Sua sessão não possui autorização para ler as fichas.',
  'not-found': 'A turma não foi encontrada neste ano letivo.',
  unavailable: 'As fichas estão temporariamente indisponíveis. Tente de novo em instantes.',
  'scope-too-large': 'Há alunos demais na turma para ler de uma vez.',
};
/** The situations in the order they are offered; any other one comes after them. Only the ones
 * some student of the classes on screen has are shown. */
const SITUATIONS_V1: readonly (readonly [string, readonly string[]])[] = [
  ['Em curso', ['EM CURSO']],
  ['Aprovado direto', ['APROVADO DIRETO']],
  ['Aprovado pela recuperação', ['APROVADO PELA RECUPERAÇÃO']],
  ['Aprovado pelo conselho', ['APROVADO PELO CONSELHO']],
  ['Reprovado', ['REPROVADO', 'REPROVADO APÓS RECUPERAÇÃO', 'REPROVADO PELO CONSELHO']],
  ['Reprovado por falta', ['REPROVADO POR FALTA', 'REPROVADO POR NÃO COMPARECIMENTO']],
  ['Transferido', ['TRANSFERIDO']],
];
const GROUP_OF_V1 = new Map(
  SITUATIONS_V1.flatMap(([group, situations]) => situations.map((item) => [item, group] as const)),
);
const groupOfV1 = (situation: string) => GROUP_OF_V1.get(situation) ?? situationLabelV1(situation);
/** The sheets behind the one on top, on each side, while the list has them. */
const DEPTHS_V1 = [2, 1] as const;
const sheetKeyV1 = (sheet: StudentSheetV1) => `${sheet.classGroup.id}:${sheet.student.id}`;
const plainV1 = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');

const toggleV1 = <T,>(set: ReadonlySet<T>, value: T): ReadonlySet<T> => {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
};

/** A student of the list: redrawn only when its own row changes, not at every click on the page. */
const StudentRowV1 = memo(function StudentRowV1({
  sheet,
  isCurrent,
  inBatch,
  withClass,
  onOpen,
  onToggle,
}: Readonly<{
  sheet: StudentSheetV1;
  isCurrent: boolean;
  inBatch: boolean;
  withClass: boolean;
  onOpen: (key: string) => void;
  onToggle: (key: string) => void;
}>) {
  const key = sheetKeyV1(sheet);
  return (
    <li className="records-row" data-current={isCurrent || undefined}>
      <Checkbox
        aria-label={`Incluir ${sheet.student.name} no lote`}
        isSelected={inBatch}
        onChange={() => onToggle(key)}
      >
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
        </Checkbox.Content>
      </Checkbox>
      <button
        type="button"
        className="records-row__open"
        aria-current={isCurrent || undefined}
        onClick={() => onOpen(key)}
      >
        <LinkedStudentPhotoAvatarV1
          decorative
          size="sm"
          className="pa-student-avatar"
          fallbackTone={sheet.student.id % 6}
          subject={{
            source: 'gradebook',
            academicYear: sheet.year,
            studentIds: [sheet.student.id],
          }}
        />
        <span className="records-row__text">
          <span className="records-row__name">{sheet.student.name}</span>
          <span
            className="records-row__detail"
            data-tone={situationToneV1(sheet.student.situation)}
          >
            {withClass ? `${sheet.classGroup.label} · ` : ''}
            {situationLabelV1(sheet.student.situation)}
          </span>
        </span>
      </button>
    </li>
  );
});

/** Another student: the sheet on top goes onto the pile at one side and the next rises from the
 * other, the way the list goes, as the Conselho's cards do (the browser's view transition; at once
 * without it or for whoever asked for less motion). */
function slideV1(forward: boolean, apply: () => void) {
  document.documentElement.dataset.recordsStep = forward ? 'next' : 'previous';
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
    apply();
  else document.startViewTransition(() => flushSync(apply));
}

/** The sheets going to paper. They are laid out apart from the screen, and the print opens once
 * every photo is in place (or after a while, without the ones that did not come). */
function PrintJobV1({
  sheets,
  onDone,
}: Readonly<{ sheets: readonly StudentSheetV1[]; onDone: () => void }>) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const deadline = Date.now() + 15_000;
    let timer = 0;
    // The letterhead still being read has no picture yet: its place is empty.
    const waiting = () =>
      root.current?.querySelector('.record-sheet__letterhead:empty') != null ||
      [...(root.current?.querySelectorAll('.student-photo-avatar[data-photo], img') ?? [])].some(
        (node) => {
          const image = node instanceof HTMLImageElement ? node : node.querySelector('img');
          return !image?.complete;
        },
      );
    const print = () => {
      if (waiting() && Date.now() < deadline) {
        timer = window.setTimeout(print, 120);
        return;
      }
      document.documentElement.classList.add('record-printing');
      window.print();
    };
    const done = () => {
      document.documentElement.classList.remove('record-printing');
      onDone();
    };
    window.addEventListener('afterprint', done);
    timer = window.setTimeout(print, 120);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', done);
      document.documentElement.classList.remove('record-printing');
    };
  }, [onDone]);
  return createPortal(
    <div ref={root} className="record-print">
      {sheets.map((sheet) => (
        <StudentRecordSheetV1 key={sheetKeyV1(sheet)} sheet={sheet} />
      ))}
    </div>,
    document.body,
  );
}

export function StudentRecordsPageV1({ isActive = true }: { readonly isActive?: boolean } = {}) {
  const [search, setSearch] = useState('');
  const wanted = plainV1(search.trim());
  // A search looks in every class: the one chosen first, the others under it.
  const state = useStudentRecordsV1(isActive, wanted !== '');
  const [groups, setGroups] = useState<ReadonlySet<string>>(new Set());
  // The students marked for the batch; with none marked, the batch is everyone listed.
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [currentKey, setCurrentKey] = useState<string | null>(null);
  const [printing, setPrinting] = useState<readonly StudentSheetV1[] | null>(null);

  // How many students each situation has, in the classes on screen.
  const counts = useMemo(() => {
    const result = new Map<string, number>(SITUATIONS_V1.map(([group]) => [group, 0]));
    for (const sheet of state.sheets) {
      const group = groupOfV1(sheet.student.situation);
      result.set(group, (result.get(group) ?? 0) + 1);
    }
    return [...result].filter(([group, count]) => count > 0 || groups.has(group));
  }, [state.sheets, groups]);
  const [listed, elsewhere] = useMemo(() => {
    const matches = (sheet: StudentSheetV1) =>
      (!groups.size || groups.has(groupOfV1(sheet.student.situation))) &&
      (!wanted || plainV1(sheet.student.name).includes(wanted));
    return [state.sheets.filter(matches), wanted ? state.others.filter(matches) : []] as const;
  }, [state.sheets, state.others, groups, wanted]);
  const shown = useMemo(() => [...listed, ...elsewhere], [listed, elsewhere]);
  const current = shown.find((sheet) => sheetKeyV1(sheet) === currentKey) ?? shown[0];
  const position = current ? shown.indexOf(current) : -1;
  // The list's order and the sheet on top, for opening a student without redrawing every row.
  const order = useRef({ keys: [] as string[], at: -1 });
  // Before the page is painted, so that a click never meets the order of the list before it.
  useLayoutEffect(() => {
    order.current = { keys: shown.map(sheetKeyV1), at: position };
  }, [shown, position]);
  const open = useCallback((key: string) => {
    const { keys, at } = order.current;
    const to = keys.indexOf(key);
    if (to === at) return;
    slideV1(to > at, () => setCurrentKey(key));
  }, []);
  const chosen = shown.filter((sheet) => picked.has(sheetKeyV1(sheet)));
  const batch = chosen.length ? chosen : shown;
  // Only a search in one class has the other classes under it.
  const apart = wanted !== '' && state.selected !== 'all';
  const classLabel = state.classes?.find((item) => item.id === state.selected)?.label;
  const toggleInBatch = useCallback(
    (key: string) => setPicked((current) => toggleV1(current, key)),
    [],
  );
  const endPrint = useRef(() => setPrinting(null)).current;

  return (
    <section aria-labelledby="records-heading" className="records-page">
      <h2 id="records-heading" className="sr-only">
        Ficha do aluno
      </h2>
      {state.failure ? (
        <Alert status="danger" role="alert">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{FAILURE_V1[state.failure]}</Alert.Title>
            <div className="mt-2">
              <Button size="sm" variant="outline" onPress={state.retry}>
                Tentar de novo
              </Button>
            </div>
          </Alert.Content>
        </Alert>
      ) : null}

      <div className="records-body">
        {state.selected === null ? null : current ? (
          // The sheet on top; behind it, fanned out, the student before it at the left and the one
          // after it at the right.
          <div className="records-preview">
            {DEPTHS_V1.map((depth) => (
              <Fragment key={depth}>
                {position >= depth ? (
                  <div
                    className="records-deck__behind"
                    data-side="before"
                    data-depth={depth}
                    aria-hidden="true"
                  />
                ) : null}
                {position + depth < shown.length ? (
                  <div
                    className="records-deck__behind"
                    data-side="after"
                    data-depth={depth}
                    aria-hidden="true"
                  />
                ) : null}
              </Fragment>
            ))}
            <div key={sheetKeyV1(current)} className="records-preview__paper">
              <StudentRecordSheetV1 sheet={current} />
            </div>
          </div>
        ) : state.waiting ? (
          // While the class is read, a blank sheet holds its place: nothing moves when it comes.
          <div className="records-preview" role="status">
            <span className="sr-only">Lendo as fichas</span>
            <div className="records-preview__paper">
              <div className="record-page" />
            </div>
          </div>
        ) : (
          <p className="records-empty">Nenhum aluno com esses filtros.</p>
        )}

        <div className="records-side">
          {state.total > 1 && state.waiting ? (
            <ProgressBar
              className="records-progress"
              aria-label="Lendo as turmas"
              value={state.total - state.waiting}
              maxValue={state.total}
            >
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
          ) : null}
          <fieldset className="records-classes" aria-label="Turma">
            {state.classes?.length ? (
              <button
                type="button"
                className="records-chip"
                aria-pressed={state.selected === 'all'}
                onClick={() => state.select('all')}
              >
                Todas
              </button>
            ) : null}
            {state.classes?.map((item) => (
              <button
                key={item.id}
                type="button"
                className="records-chip"
                aria-pressed={state.selected === item.id}
                title={item.label}
                onClick={() => state.select(item.id)}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </fieldset>
          <div className="records-side__tools">
            <fieldset className="records-situations" aria-label="Situação">
              {counts.map(([group, count]) => (
                <button
                  key={group}
                  type="button"
                  className="records-chip"
                  data-tone={situationToneV1(group.toLocaleUpperCase('pt-BR'))}
                  aria-pressed={groups.has(group)}
                  title={group}
                  onClick={() => setGroups(toggleV1(groups, group))}
                >
                  <span>{group}</span>
                  <b>{count}</b>
                </button>
              ))}
            </fieldset>
            <div className="records-bar__print">
              <Button
                size="sm"
                variant="primary"
                isDisabled={!current || printing !== null}
                onPress={() => current && setPrinting([current])}
              >
                <Printer className="size-4" />
                Imprimir ficha
              </Button>
              <Button
                size="sm"
                variant="outline"
                isDisabled={!batch.length || printing !== null}
                onPress={() => setPrinting(batch)}
              >
                <Printer className="size-4" />
                Imprimir lote · {batch.length}
              </Button>
            </div>
          </div>

          {state.selected === null ? null : (
            <aside className="records-list" aria-label="Alunos">
              <SearchField aria-label="Buscar aluno" value={search} onChange={setSearch}>
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder="Buscar aluno" />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
              <div className="records-list__head">
                <Checkbox
                  isSelected={chosen.length === shown.length && shown.length > 0}
                  isIndeterminate={chosen.length > 0 && chosen.length < shown.length}
                  isDisabled={!shown.length}
                  onChange={(all) => {
                    const next = new Set(picked);
                    for (const sheet of shown)
                      if (all) next.add(sheetKeyV1(sheet));
                      else next.delete(sheetKeyV1(sheet));
                    setPicked(next);
                  }}
                >
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <span>
                      {chosen.length
                        ? `${chosen.length} de ${shown.length} no lote`
                        : `Todos os ${shown.length} no lote`}
                    </span>
                  </Checkbox.Content>
                </Checkbox>
              </div>
              <div className="records-list__rows">
                {apart ? <p className="records-list__group">{classLabel}</p> : null}
                <ul>
                  {listed.map((sheet) => {
                    const key = sheetKeyV1(sheet);
                    return (
                      <StudentRowV1
                        key={key}
                        sheet={sheet}
                        isCurrent={sheet === current}
                        inBatch={picked.has(key)}
                        withClass={state.selected === 'all'}
                        onOpen={open}
                        onToggle={toggleInBatch}
                      />
                    );
                  })}
                </ul>
                {apart && (elsewhere.length || state.searching || state.missed) ? (
                  <>
                    <p className="records-list__group">
                      Outras turmas
                      {state.searching ? <span>Buscando…</span> : null}
                      {!state.searching && state.missed ? (
                        <span role="alert">Nem todas as turmas foram lidas</span>
                      ) : null}
                    </p>
                    <ul>
                      {elsewhere.map((sheet) => {
                        const key = sheetKeyV1(sheet);
                        return (
                          <StudentRowV1
                            key={key}
                            sheet={sheet}
                            isCurrent={sheet === current}
                            inBatch={picked.has(key)}
                            withClass
                            onOpen={open}
                            onToggle={toggleInBatch}
                          />
                        );
                      })}
                    </ul>
                  </>
                ) : null}
              </div>
            </aside>
          )}
        </div>
      </div>
      {printing ? <PrintJobV1 sheets={printing} onDone={endPrint} /> : null}
    </section>
  );
}
