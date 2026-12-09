import './student-records-v1.css';
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Alert, Button, Checkbox, ProgressBar, SearchField, Skeleton } from '@heroui/react';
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

/** Every class one click away, "Todas" before them. */
function ClassChipsV1({
  classes,
  selected,
  onSelect,
}: Readonly<{
  classes: readonly { id: number; label: string }[] | null;
  selected: number | 'all' | null;
  onSelect: (choice: number | 'all') => void;
}>) {
  return (
    <fieldset className="records-classes" aria-label="Turma">
      {classes?.length ? (
        <button
          type="button"
          className="records-chip records-chip--all"
          aria-pressed={selected === 'all'}
          onClick={() => onSelect('all')}
        >
          Todas
        </button>
      ) : null}
      {classes?.map((item) => (
        <button
          key={item.id}
          type="button"
          className="records-chip"
          aria-pressed={selected === item.id}
          title={item.label}
          onClick={() => onSelect(item.id)}
        >
          <span>{item.label}</span>
        </button>
      ))}
    </fieldset>
  );
}
function FailureV1({
  failure,
  onRetry,
}: Readonly<{ failure: StudentRecordsFailureV1; onRetry: () => void }>) {
  return (
    <Alert status="danger" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{FAILURE_V1[failure]}</Alert.Title>
        <div className="mt-2">
          <Button size="sm" variant="outline" onPress={onRetry}>
            Tentar de novo
          </Button>
        </div>
      </Alert.Content>
    </Alert>
  );
}
/** The students of one part of the list. */
function StudentRowsV1({
  sheets,
  current,
  picked,
  withClass,
  onOpen,
  onToggle,
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  current: StudentSheetV1 | undefined;
  picked: ReadonlySet<string>;
  withClass: boolean;
  onOpen: (key: string) => void;
  onToggle: (key: string) => void;
}>) {
  return (
    <ul>
      {sheets.map((sheet) => {
        const key = sheetKeyV1(sheet);
        return (
          <StudentRowV1
            key={key}
            sheet={sheet}
            isCurrent={sheet === current}
            inBatch={picked.has(key)}
            withClass={withClass}
            onOpen={onOpen}
            onToggle={onToggle}
          />
        );
      })}
    </ul>
  );
}
/** Printing the sheet on top, or the batch: the students chosen, else all those listed. */
function PrintButtonsV1({
  current,
  batch,
  reading,
  busy,
  onPrint,
}: Readonly<{
  current: StudentSheetV1 | undefined;
  batch: readonly StudentSheetV1[];
  reading: boolean;
  busy: boolean;
  onPrint: (sheets: readonly StudentSheetV1[]) => void;
}>) {
  return (
    <div className="records-bar__print">
      <Button
        size="sm"
        variant="primary"
        isDisabled={!current || busy}
        onPress={() => current && onPrint([current])}
      >
        <Printer className="size-4" />
        Imprimir ficha
      </Button>
      <Button
        size="sm"
        variant="outline"
        isDisabled={!batch.length || busy}
        onPress={() => onPrint(batch)}
      >
        <Printer className="size-4" />
        {reading ? 'Imprimir lote' : `Imprimir lote · ${batch.length}`}
      </Button>
    </div>
  );
}
/** The situations of the classes on screen, to list only some; while a class is read, as many
 * placeholders as the class before had, so the card keeps its height. */
function SituationsV1({
  counts,
  groups,
  reading,
  placeholders,
  onToggle,
}: Readonly<{
  counts: readonly (readonly [string, number])[];
  groups: ReadonlySet<string>;
  reading: boolean;
  placeholders: number;
  onToggle: (group: string) => void;
}>) {
  return (
    <fieldset className="records-situations" aria-label="Situação" aria-busy={reading}>
      {reading
        ? Array.from({ length: placeholders }, (_, index) => (
            <Skeleton key={index} className="records-chip records-chip--skeleton" />
          ))
        : null}
      {counts.map(([group, count]) => (
        <button
          key={group}
          type="button"
          className="records-chip"
          data-tone={situationToneV1(group.toLocaleUpperCase('pt-BR'))}
          aria-pressed={groups.has(group)}
          title={group}
          onClick={() => onToggle(group)}
        >
          <span>{group}</span>
          <b>{count}</b>
        </button>
      ))}
    </fieldset>
  );
}
/** The students' lines while the class is read: as tall as theirs, so nothing moves when they come. */
function StudentRowsSkeletonV1() {
  return (
    <ul aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index} className="records-row records-row--skeleton">
          <Skeleton className="records-row__check-skeleton" />
          <span className="records-row__open">
            <Skeleton className="pa-student-avatar rounded-full" />
            <span className="records-row__text">
              <Skeleton className="records-row__name-skeleton" />
              <Skeleton className="records-row__detail-skeleton" />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
const batchLabelV1 = (chosen: number, listed: number) =>
  chosen ? `${chosen} de ${listed} no lote` : `Todos os ${listed} no lote`;
/** The whole list in the batch, or the students chosen: how many, and a box for all of them. */
function BatchHeadV1({
  chosen,
  listed,
  reading,
  onAll,
}: Readonly<{ chosen: number; listed: number; reading: boolean; onAll: (all: boolean) => void }>) {
  return (
    <div className="records-list__head">
      <Checkbox
        isSelected={chosen === listed && listed > 0}
        isIndeterminate={chosen > 0 && chosen < listed}
        isDisabled={!listed}
        onChange={onAll}
      >
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          {reading ? (
            <Skeleton className="records-list__label-skeleton" />
          ) : (
            <span>{batchLabelV1(chosen, listed)}</span>
          )}
        </Checkbox.Content>
      </Checkbox>
    </div>
  );
}
/** How the search in the other classes goes: still reading, or some class could not be read. */
function SearchStateV1({ searching, missed }: Readonly<{ searching: boolean; missed: boolean }>) {
  if (searching) return <span>Buscando…</span>;
  return missed ? <span role="alert">Nem todas as turmas foram lidas</span> : null;
}
/** Reading every class: a thin line over the card's top edge, which moves nothing on the page. */
function ReadingProgressV1({ total, waiting }: Readonly<{ total: number; waiting: number }>) {
  if (total <= 1 || !waiting) return null;
  return (
    <ProgressBar
      className="records-progress"
      aria-label="Lendo as turmas"
      value={total - waiting}
      maxValue={total}
    >
      <ProgressBar.Track>
        <ProgressBar.Fill />
      </ProgressBar.Track>
    </ProgressBar>
  );
}
/** How many students each situation has, in the classes on screen (a situation chosen stays). */
function situationCountsV1(sheets: readonly StudentSheetV1[], groups: ReadonlySet<string>) {
  const result = new Map<string, number>(SITUATIONS_V1.map(([group]) => [group, 0]));
  for (const sheet of sheets) {
    const group = groupOfV1(sheet.student.situation);
    result.set(group, (result.get(group) ?? 0) + 1);
  }
  return [...result].filter(([group, count]) => count > 0 || groups.has(group));
}

/** While a class is read, as many situations as the class before had: the card keeps its height. */
function useSituationsBeforeV1(reading: boolean, shown: number) {
  const [before, setBefore] = useState(2);
  useEffect(() => {
    if (!reading && shown) setBefore(shown);
  }, [reading, shown]);
  return before;
}

/** Whether a student is listed: of a situation chosen (or any), and with the name searched. */
function listedV1(sheet: StudentSheetV1, groups: ReadonlySet<string>, wanted: string) {
  return (
    (!groups.size || groups.has(groupOfV1(sheet.student.situation))) &&
    (!wanted || plainV1(sheet.student.name).includes(wanted))
  );
}
/** A search in one class: the students found in the other classes, under it, as they are read. */
function OtherClassesV1({
  sheets,
  current,
  picked,
  searching,
  missed,
  onOpen,
  onToggle,
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  current: StudentSheetV1 | undefined;
  picked: ReadonlySet<string>;
  searching: boolean;
  missed: boolean;
  onOpen: (key: string) => void;
  onToggle: (key: string) => void;
}>) {
  if (!sheets.length && !searching && !missed) return null;
  return (
    <>
      <p className="records-list__group">
        Outras turmas
        <SearchStateV1 searching={searching} missed={missed} />
      </p>
      <StudentRowsV1
        sheets={sheets}
        current={current}
        picked={picked}
        withClass
        onOpen={onOpen}
        onToggle={onToggle}
      />
    </>
  );
}
/** The sheet on top; behind it, fanned out, the students before it at the left and after it at
 * the right. While the class is read, a blank sheet holds its place: nothing moves when it comes. */
function SheetPileV1({
  sheets,
  position,
  current,
  waiting,
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  position: number;
  current: StudentSheetV1 | undefined;
  waiting: boolean;
}>) {
  if (!current && !waiting) return <p className="records-empty">Nenhum aluno com esses filtros.</p>;
  if (!current)
    return (
      <output className="records-preview">
        <span className="sr-only">Lendo as fichas</span>
        <div className="records-preview__paper">
          {/* The sheet's parts in place while they are read: the letterhead, the student, the
              grades, the chart and the attendance. */}
          <div className="record-page records-sheet-skeleton" aria-hidden="true">
            <Skeleton className="records-sheet-skeleton__band" />
            <Skeleton className="records-sheet-skeleton__title" />
            <Skeleton className="records-sheet-skeleton__student" />
            <Skeleton className="records-sheet-skeleton__grades" />
            <Skeleton className="records-sheet-skeleton__chart" />
            <Skeleton className="records-sheet-skeleton__attendance" />
          </div>
        </div>
      </output>
    );
  const sides = DEPTHS_V1.flatMap((depth) => [
    position >= depth ? (['before', depth] as const) : null,
    position + depth < sheets.length ? (['after', depth] as const) : null,
  ]).filter((side) => side !== null);
  return (
    <div className="records-preview">
      {sides.map(([side, depth]) => (
        <div
          key={`${side}${depth}`}
          className="records-deck__behind"
          data-side={side}
          data-depth={depth}
          aria-hidden="true"
        />
      ))}
      <div key={sheetKeyV1(current)} className="records-preview__paper">
        <StudentRecordSheetV1 sheet={current} />
      </div>
    </div>
  );
}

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

  const counts = useMemo(() => situationCountsV1(state.sheets, groups), [state.sheets, groups]);
  const [listed, elsewhere] = useMemo(() => {
    const matches = (sheet: StudentSheetV1) => listedV1(sheet, groups, wanted);
    return [state.sheets.filter(matches), wanted ? state.others.filter(matches) : []] as const;
  }, [state.sheets, state.others, groups, wanted]);
  const shown = useMemo(() => [...listed, ...elsewhere], [listed, elsewhere]);
  const current = shown.find((sheet) => sheetKeyV1(sheet) === currentKey) ?? shown[0];
  // The class still on its way, with nothing of it on screen yet: its parts wait as placeholders.
  const reading = state.waiting > 0 && state.sheets.length === 0;
  const situationsBefore = useSituationsBeforeV1(reading, counts.length);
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
        Boletim e Ficha do aluno
      </h2>
      {state.failure ? <FailureV1 failure={state.failure} onRetry={state.retry} /> : null}

      <div className="records-body">
        {state.selected === null ? null : (
          <SheetPileV1
            sheets={shown}
            position={position}
            current={current}
            waiting={state.waiting > 0}
          />
        )}

        <div className="records-side">
          <ReadingProgressV1 total={state.total} waiting={state.waiting} />
          <ClassChipsV1 classes={state.classes} selected={state.selected} onSelect={state.select} />
          <div className="records-side__tools">
            <SituationsV1
              counts={counts}
              groups={groups}
              reading={reading}
              placeholders={situationsBefore}
              onToggle={(group) => setGroups(toggleV1(groups, group))}
            />
            <PrintButtonsV1
              current={current}
              batch={batch}
              reading={reading}
              busy={printing !== null}
              onPrint={setPrinting}
            />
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
              <BatchHeadV1
                chosen={chosen.length}
                listed={shown.length}
                reading={reading}
                onAll={(all) => setPicked(all ? new Set(shown.map(sheetKeyV1)) : new Set())}
              />
              <div className="records-list__rows">
                {apart ? <p className="records-list__group">{classLabel}</p> : null}
                {reading ? <StudentRowsSkeletonV1 /> : null}
                <StudentRowsV1
                  sheets={listed}
                  current={current}
                  picked={picked}
                  withClass={state.selected === 'all'}
                  onOpen={open}
                  onToggle={toggleInBatch}
                />
                {apart ? (
                  <OtherClassesV1
                    sheets={elsewhere}
                    current={current}
                    picked={picked}
                    searching={state.searching > 0}
                    missed={state.missed > 0}
                    onOpen={open}
                    onToggle={toggleInBatch}
                  />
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
