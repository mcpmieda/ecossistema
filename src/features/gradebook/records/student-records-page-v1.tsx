import './student-records-v1.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
const sheetKeyV1 = (sheet: StudentSheetV1) => `${sheet.classGroup.id}:${sheet.student.id}`;
const plainV1 = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');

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
  const state = useStudentRecordsV1(isActive);
  const [groups, setGroups] = useState<ReadonlySet<string>>(new Set());
  const [search, setSearch] = useState('');
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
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
  const listed = useMemo(() => {
    const wanted = plainV1(search.trim());
    return state.sheets.filter(
      (sheet) =>
        (!groups.size || groups.has(groupOfV1(sheet.student.situation))) &&
        (!wanted || plainV1(sheet.student.name).includes(wanted)),
    );
  }, [state.sheets, groups, search]);
  const current = listed.find((sheet) => sheetKeyV1(sheet) === currentKey) ?? listed[0];
  const batch = listed.filter((sheet) => !left.has(sheetKeyV1(sheet)));
  const toggle = <T,>(set: ReadonlySet<T>, value: T) => {
    const next = new Set(set);
    if (!next.delete(value)) next.add(value);
    return next;
  };
  const endPrint = useRef(() => setPrinting(null)).current;

  return (
    <section aria-labelledby="records-heading" className="records-page">
      <h2 id="records-heading" className="sr-only">
        Ficha do aluno
      </h2>
      <div className="records-bar">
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
        <fieldset className="records-situations" aria-label="Situação">
          {counts.map(([group, count]) => (
            <button
              key={group}
              type="button"
              className="records-chip"
              data-tone={situationToneV1(group.toLocaleUpperCase('pt-BR'))}
              aria-pressed={groups.has(group)}
              onClick={() => setGroups(toggle(groups, group))}
            >
              {group}
              <b>{count}</b>
            </button>
          ))}
        </fieldset>
        {state.waiting ? (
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

      {state.selected === null ? null : (
        <div className="records-body">
          {current ? (
            <div className="records-preview">
              <div key={sheetKeyV1(current)} className="records-preview__paper">
                <StudentRecordSheetV1 sheet={current} />
              </div>
            </div>
          ) : (
            <p className="records-empty">
              {state.waiting ? 'Lendo as fichas…' : 'Nenhum aluno com esses filtros.'}
            </p>
          )}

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
                isSelected={batch.length === listed.length && listed.length > 0}
                isIndeterminate={batch.length > 0 && batch.length < listed.length}
                isDisabled={!listed.length}
                onChange={(all) => {
                  const next = new Set(left);
                  for (const sheet of listed)
                    if (all) next.delete(sheetKeyV1(sheet));
                    else next.add(sheetKeyV1(sheet));
                  setLeft(next);
                }}
              >
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <span>
                    {batch.length} de {listed.length} no lote
                  </span>
                </Checkbox.Content>
              </Checkbox>
            </div>
            <ul className="records-list__rows">
              {listed.map((sheet) => {
                const key = sheetKeyV1(sheet);
                return (
                  <li
                    key={key}
                    className="records-row"
                    data-current={sheet === current || undefined}
                  >
                    <Checkbox
                      aria-label={`Incluir ${sheet.student.name} no lote`}
                      isSelected={!left.has(key)}
                      onChange={() => setLeft(toggle(left, key))}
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
                      aria-current={sheet === current || undefined}
                      onClick={() => setCurrentKey(key)}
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
                          {state.selected === 'all' ? `${sheet.classGroup.label} · ` : ''}
                          {situationLabelV1(sheet.student.situation)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
      {printing ? <PrintJobV1 sheets={printing} onDone={endPrint} /> : null}
    </section>
  );
}
