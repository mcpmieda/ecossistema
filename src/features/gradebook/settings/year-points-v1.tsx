import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertDialog,
  Button,
  Card,
  Chip,
  Description,
  Input,
  Label,
  Skeleton,
  Switch,
  TextField,
} from '@heroui/react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
import { notifyLiveChangeV1 } from '../../../shared/live-data/live-refresh-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import {
  assessmentLabelV1,
  type AssessmentNamesReadyV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import {
  MOST_ACTIVITIES_V1,
  pointsTextV1,
  quantitativeMilliV1,
  yearPointsProblemsV1,
  type ReadyActivityV1,
  type YearPointsV1,
} from '../../../../shared/gradebook-contracts/settings/year-points-v1';
import { askYearSettingsV1 } from './year-setting-v1';

/** What the card shows, as typed: nothing is changed under the person's fingers. */
type ActivityDraftV1 = { key: number; name: string; maximum: string };
type TermDraftV1 = Record<'maximum' | 'qualitative' | 'first' | 'second', string> & {
  activities: ActivityDraftV1[];
};
type DraftV1 = { annual: string; percent: string; bySchool: boolean; terms: TermDraftV1[] };
type SavedV1 = Pick<AssessmentNamesReadyV1, 'points' | 'assessmentsBySchool' | 'activities'>;

const typedV1 = (value: number) => String(value).replace('.', ',');
/** Thousandths of what was typed, with up to two decimals; null while it is not a number of points. */
function milliOfV1(text: string): number | null {
  const typed = /^\d{1,4}(?:[.,]\d{1,2})?$/u.exec(text.trim());
  return typed ? Math.round(Number(typed[0].replace(',', '.')) * 1000) || null : null;
}
let nextKeyV1 = 0;
function draftOfV1({ points, assessmentsBySchool, activities }: SavedV1): DraftV1 {
  return {
    bySchool: assessmentsBySchool,
    annual: typedV1(points.annualMaximumMilli / 1000),
    percent: typedV1(
      Math.round((points.minimumApprovalMilli / points.annualMaximumMilli) * 10_000) / 100,
    ),
    terms: points.terms.map((term, index) => ({
      maximum: typedV1(term.maximumMilli / 1000),
      qualitative: typedV1(term.qualitativeMilli / 1000),
      first: typedV1(term.firstAssessmentMilli / 1000),
      second: typedV1((quantitativeMilliV1(term) - term.firstAssessmentMilli) / 1000),
      activities: activities
        .filter(({ term }) => term === index + 1)
        .map(({ name, maximumMilli }) => ({
          key: nextKeyV1++,
          name: name ?? '',
          maximum: maximumMilli === null ? '' : typedV1(maximumMilli / 1000),
        })),
    })),
  };
}

const NUMBERS_V1 = 'Preencha com números maiores que zero, com até duas casas decimais.';
const TERMS_V1 = [1, 2, 3] as const;
type ReadDraftV1 = {
  /** What the trimesters add up to as it is typed, and what each one gives the two assessments. */
  year: string;
  terms: readonly { text: string; quantitative: string }[];
  /** The first thing that does not add up in the year (0) and in each trimester. */
  problems: readonly (string | null)[];
  /** What would be saved, once everything adds up. */
  value: SavedV1 | null;
};
function readDraftV1(draft: DraftV1, saved: SavedV1): ReadDraftV1 {
  const annual = milliOfV1(draft.annual);
  const percent = milliOfV1(draft.percent);
  /** The blue mark of what is worth that much. */
  const passing = (maximum: number | null) =>
    maximum === null || percent === null ? null : Math.round((maximum * percent) / 100_000);
  const fromPassing = (mark: number | null) =>
    mark === null ? '' : `Nota azul a partir de ${pointsTextV1(mark)}.`;
  const terms = draft.terms.map((term, index) => {
    const maximum = milliOfV1(term.maximum);
    const qualitative = milliOfV1(term.qualitative);
    const quantitative = (maximum ?? 0) - (qualitative ?? 0);
    const before = saved.points.terms[index]!;
    // With each teacher saying theirs, they begin from as much of the two together as before.
    const begins =
      Math.round((before.firstAssessmentMilli * quantitative) / quantitativeMilliV1(before) / 10) *
      10;
    const [first, second] = draft.bySchool
      ? [milliOfV1(term.first), milliOfV1(term.second)]
      : [begins, quantitative - begins];
    const sum = (first ?? 0) + (second ?? 0);
    const activities = term.activities.map((item, place) => ({
      term: TERMS_V1[index]!,
      position: place + 1,
      name: item.name.trim() || null,
      maximumMilli: milliOfV1(item.maximum),
    }));
    let problem: string | null = null;
    if (
      [maximum, qualitative, first, second].includes(null) ||
      term.activities.some((item, at) => item.maximum.trim() && !activities[at]!.maximumMilli)
    )
      problem = NUMBERS_V1;
    else if (activities.some(({ name, maximumMilli }) => name === null && maximumMilli === null))
      problem = 'Dê um nome ou um valor a cada atividade.';
    else if (quantitative <= 0) problem = 'O qualitativo passa do que o trimestre vale.';
    else if (sum !== quantitative)
      problem = `As avaliações somam ${pointsTextV1(sum)}, mas o quantitativo vale ${pointsTextV1(quantitative)}.`;
    return {
      points: {
        maximumMilli: maximum ?? 0,
        qualitativeMilli: qualitative ?? 0,
        firstAssessmentMilli: first ?? 0,
      },
      activities,
      problem,
      text: fromPassing(passing(maximum)),
      quantitative: quantitative > 0 ? pointsTextV1(quantitative) : '–',
    };
  });
  const value = {
    points: {
      annualMaximumMilli: annual ?? 0,
      minimumApprovalMilli: passing(annual) ?? 0,
      terms: terms.map(({ points }) => points) as YearPointsV1['terms'],
    },
    assessmentsBySchool: draft.bySchool,
    activities: terms.flatMap(({ activities }): ReadyActivityV1[] => activities),
  };
  const found = yearPointsProblemsV1(value.points, value.activities);
  const foundIn = (at: number) => found.find(({ term }) => term === at)?.message ?? null;
  const unread = annual === null || percent === null;
  const problems = [
    unread ? NUMBERS_V1 : foundIn(0),
    ...terms.map(({ problem }, index) => problem ?? (unread ? null : foundIn(index + 1))),
  ];
  const sum = terms.reduce((all, { points }) => all + points.maximumMilli, 0);
  return {
    year: `Os trimestres somam ${pointsTextV1(sum)}. ${fromPassing(passing(annual))}`,
    terms,
    problems,
    value: problems.some(Boolean) ? null : value,
  };
}
const sameV1 = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);
/** What is saved, and what is typed over it; null while the card shows what is saved. */
type StateV1 = { saved: AssessmentNamesReadyV1 | null; draft: DraftV1 | null };
const unsavedV1 = ({ saved, draft }: StateV1) =>
  draft !== null &&
  saved !== null &&
  !sameV1(readDraftV1(draft, saved).value, {
    points: saved.points,
    assessmentsBySchool: saved.assessmentsBySchool,
    activities: saved.activities,
  });

/** Valores das notas: what the year, each trimester and each assessment are worth, whether the last is
 * for each teacher to say, the percent that approves, and the activities the school leaves ready. */
export function YearPointsCardV1({ isActive = true }: Readonly<{ isActive?: boolean }>) {
  const scope = useGradebookYear();
  if (!scope?.year) return null;
  return (
    <YearPointsEditorV1
      key={`${scope.epoch}:${scope.year}`}
      year={scope.year}
      isActive={isActive}
      onAuthorizationLost={scope.clearAuthorization}
    />
  );
}

/** A number of points, or the percent, typed with a comma. */
function PointsFieldV1({
  label,
  of = '',
  value,
  readOnly,
  onChange,
}: Readonly<{
  label: string;
  /** What tells it from the same field of another trimester, only read aloud. */
  of?: string;
  value: string;
  readOnly: boolean;
  onChange: (value: string) => void;
}>) {
  return (
    <TextField className="min-w-0" value={value} isReadOnly={readOnly} onChange={onChange}>
      <Label className="truncate text-xs text-muted">
        <span aria-hidden="true">{label}</span>
        <span className="sr-only">{label + of}</span>
      </Label>
      <Input inputMode="decimal" maxLength={7} />
    </TextField>
  );
}

/** What adds up, or the first thing that does not. */
function SumV1({ problem, text }: Readonly<{ problem: string | null; text: string }>) {
  return (
    <p aria-live="polite" className={`text-xs ${problem ? 'text-danger' : 'text-muted'}`}>
      {problem ?? text}
    </p>
  );
}

/** The activities of a trimester the school leaves ready, in the order the teachers find them. */
function ActivitiesV1({
  of,
  activities,
  readOnly,
  onChange,
}: Readonly<{
  of: string;
  activities: readonly ActivityDraftV1[];
  readOnly: boolean;
  onChange: (activities: ActivityDraftV1[]) => void;
}>) {
  const put = (at: number, change: Partial<ActivityDraftV1>) =>
    onChange(activities.map((item, place) => (place === at ? { ...item, ...change } : item)));
  const move = (from: number, to: number) => {
    const next = [...activities];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <div className="grid grid-cols-1 gap-2">
      <h4 className="text-xs font-semibold">Atividades prontas</h4>
      {activities.length ? (
        <ol className="grid grid-cols-1 gap-2">
          {activities.map((item, place) => {
            const name = `atividade ${place + 1}${of}`;
            return (
              <li key={item.key} className="flex items-center gap-1">
                <span aria-hidden="true" className="w-4 shrink-0 text-xs tabular-nums text-muted">
                  {place + 1}
                </span>
                <TextField
                  className="min-w-0 flex-1"
                  aria-label={`Nome da ${name}`}
                  value={item.name}
                  isReadOnly={readOnly}
                  onChange={(value) => put(place, { name: value })}
                >
                  <Input maxLength={80} placeholder="Nome" />
                </TextField>
                <TextField
                  className="w-16 shrink-0"
                  aria-label={`Valor da ${name}`}
                  value={item.maximum}
                  isReadOnly={readOnly}
                  onChange={(value) => put(place, { maximum: value })}
                >
                  <Input inputMode="decimal" maxLength={7} placeholder="Valor" />
                </TextField>
                {readOnly ? null : (
                  <>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label={`Subir a ${name}`}
                      isDisabled={place === 0}
                      onPress={() => move(place, place - 1)}
                    >
                      <ArrowUp size={15} />
                    </Button>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label={`Descer a ${name}`}
                      isDisabled={place === activities.length - 1}
                      onPress={() => move(place, place + 1)}
                    >
                      <ArrowDown size={15} />
                    </Button>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label={`Tirar a ${name}`}
                      onPress={() => onChange(activities.filter((_, at) => at !== place))}
                    >
                      <X size={15} />
                    </Button>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      ) : null}
      {readOnly || activities.length === MOST_ACTIVITIES_V1 ? null : (
        <Button
          size="sm"
          variant="secondary"
          className="justify-self-start"
          aria-label={`Adicionar atividade${of}`}
          onPress={() => onChange([...activities, { key: nextKeyV1++, name: '', maximum: '' }])}
        >
          <Plus size={15} />
          Adicionar
        </Button>
      )}
    </div>
  );
}

/** One trimester: what it is worth, the two assessments when they are the school's, and its activities. */
function TermPointsV1({
  at,
  term,
  read,
  problem,
  names,
  bySchool,
  hasActivities,
  readOnly,
  onChange,
}: Readonly<{
  at: 1 | 2 | 3;
  term: TermDraftV1;
  read: ReadDraftV1['terms'][number];
  problem: string | null;
  names: AssessmentNamesReadyV1['names'];
  bySchool: boolean;
  hasActivities: boolean;
  readOnly: boolean;
  onChange: (change: Partial<TermDraftV1>) => void;
}>) {
  const of = ` do ${at}º trimestre`;
  const field = (part: 'maximum' | 'qualitative' | 'first' | 'second', label: string) => (
    <PointsFieldV1
      label={label}
      of={of}
      value={term[part]}
      readOnly={readOnly}
      onChange={(value) => onChange({ [part]: value })}
    />
  );
  return (
    <fieldset className="grid min-w-0 grid-cols-1 content-start gap-2">
      <legend className="mb-2 text-sm font-semibold">{at}º trimestre</legend>
      <div className="grid grid-cols-3 gap-2">
        {field('maximum', 'Vale')}
        {field('qualitative', 'Qualitativo')}
        <dl className="grid min-w-0 content-between pb-2 ps-1">
          <dt className="truncate text-xs font-medium">Quantitativo</dt>
          <dd className="text-sm font-semibold tabular-nums">{read.quantitative}</dd>
        </dl>
      </div>
      {bySchool ? (
        <div className="grid grid-cols-2 gap-2">
          {field('first', assessmentLabelV1(1, at, names))}
          {field('second', assessmentLabelV1(2, at, names))}
        </div>
      ) : null}
      <SumV1 problem={problem} text={read.text} />
      {hasActivities ? (
        <ActivitiesV1
          of={of}
          activities={term.activities}
          readOnly={readOnly}
          onChange={(activities) => onChange({ activities })}
        />
      ) : null}
    </fieldset>
  );
}

/** What a change of the points does to what the teachers already have. */
type EffectsV1 = {
  /** The teachers' own values give way to the school's: all of them, or where the two assessments are
   * no longer worth the same together. */
  takesBack: boolean;
  beginsAgain: boolean;
  /** The year has grades: everything is calculated again. */
  regrades: boolean;
};
function effectsOfV1(saved: AssessmentNamesReadyV1, next: SavedV1): EffectsV1 {
  const isTheirs = !saved.assessmentsBySchool;
  return {
    takesBack: isTheirs && next.assessmentsBySchool,
    beginsAgain:
      isTheirs &&
      next.points.terms.some(
        (term, at) => quantitativeMilliV1(term) !== quantitativeMilliV1(saved.points.terms[at]!),
      ),
    regrades: saved.graded && !sameV1(next.points, saved.points),
  };
}
function AskToSaveV1({
  year,
  effects: { takesBack, beginsAgain, regrades },
  isOpen,
  onOpenChange,
  onSave,
}: Readonly<{
  year: number;
  effects: EffectsV1;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: () => void;
}>) {
  return (
    <AlertDialog.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>Mudar os valores das notas de {year}?</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="grid gap-2">
            {takesBack ? (
              <p>
                As avaliações de todas as turmas passam a valer o que a escola definiu, no lugar do
                que cada professor escolheu.
              </p>
            ) : null}
            {beginsAgain && !takesBack ? (
              <p>
                Nos trimestres em que as duas avaliações passam a somar outro valor, cada uma volta
                ao da escola, no lugar do que cada professor escolheu.
              </p>
            ) : null}
            {regrades ? (
              <p>
                O ano já tem notas. Elas ficam como estão, e todos os resultados são recalculados
                com os novos valores, no Centro e no Portal do Aluno.
              </p>
            ) : null}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="secondary" onPress={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              onPress={() => {
                onOpenChange(false);
                onSave();
              }}
            >
              {regrades ? 'Salvar e recalcular' : 'Salvar'}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** The points of the year as they are saved and as they are typed over that. */
function useYearPointsV1(year: number, isActive: boolean, onAuthorizationLost: () => void) {
  const [state, setState] = useState<StateV1>({ saved: null, draft: null });
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // As in the other rules of the year: a change goes even while a reading is on its way.
  const reading = useRef(false);
  const writing = useRef(false);
  const load = useCallback(async () => {
    if (reading.current || writing.current) return;
    reading.current = true;
    const response = await askYearSettingsV1({ contractVersion: 1, operation: 'read', year });
    reading.current = false;
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (writing.current) return;
    if (response.state === 'ready')
      setState((before) => ({ saved: response, draft: unsavedV1(before) ? before.draft : null }));
    setFailure(response.state === 'ready' ? null : 'Não foi possível carregar.');
  }, [year, onAuthorizationLost]);
  useEffect(() => {
    if (isActive) void load();
  }, [isActive, load]);
  const dirty = unsavedV1(state);
  useDraftNavigationGuardV1(dirty || saving);
  useLiveRefreshV1(load, {
    enabled: isActive,
    canRefresh: () => !reading.current && !writing.current && !dirty,
  });
  const save = async (value: SavedV1) => {
    if (writing.current) return;
    writing.current = true;
    setSaving(true);
    setFailure(null);
    const response = await askYearSettingsV1({
      contractVersion: 1,
      operation: 'save-points',
      year,
      ...value,
    });
    writing.current = false;
    setSaving(false);
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (response.state !== 'ready') {
      setFailure(
        response.state === 'conflict' && response.term
          ? `Já há nota ou atividade acima desse valor no ${response.term}º trimestre.`
          : 'Não foi possível salvar. O que você digitou foi mantido.',
      );
      return;
    }
    setState({ saved: response, draft: null });
    notifyLiveChangeV1('gradebook');
    notifyLiveChangeV1('portal');
  };
  return {
    ...state,
    failure,
    saving,
    dirty,
    load,
    save,
    type: (draft: DraftV1) => setState({ saved: state.saved, draft }),
    discard: () => {
      setState({ saved: state.saved, draft: null });
      setFailure(null);
    },
  };
}

const CHIPS_V1 = {
  saved: { label: 'Salvo', color: 'success' },
  saving: { label: 'Salvando…', color: 'warning' },
  typing: { label: 'Editando', color: 'warning' },
  failed: { label: 'Não salvo', color: 'danger' },
} as const;
function chipOfV1({ saving, dirty, failure }: ReturnType<typeof useYearPointsV1>) {
  if (saving) return CHIPS_V1.saving;
  if (!dirty) return CHIPS_V1.saved;
  return failure ? CHIPS_V1.failed : CHIPS_V1.typing;
}

/** What the year and its trimesters are worth, to read or to type. */
function PointsFormV1({
  year,
  saved,
  shown,
  read,
  saving,
  onChange: put,
}: Readonly<{
  year: number;
  saved: AssessmentNamesReadyV1;
  shown: DraftV1;
  read: ReadDraftV1;
  saving: boolean;
  onChange: (change: Partial<DraftV1>) => void;
}>) {
  const readOnly = !saved.gradesOnSite || saving;
  return (
    <div className="grid gap-4">
      {saved.gradesOnSite ? null : (
        <p className="text-sm">Os valores de {year} são os das planilhas.</p>
      )}
      <div className="grid gap-4 @5xl:grid-cols-3">
        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2">
            <PointsFieldV1
              label="O ano vale"
              value={shown.annual}
              readOnly={readOnly}
              onChange={(annual) => put({ annual })}
            />
            <PointsFieldV1
              label="Aprovação (%)"
              value={shown.percent}
              readOnly={readOnly}
              onChange={(percent) => put({ percent })}
            />
          </div>
          <SumV1 problem={read.problems[0]!} text={read.year} />
        </div>
        {saved.gradesOnSite ? (
          <Switch
            className="@5xl:col-span-2 @5xl:pt-8"
            isSelected={shown.bySchool}
            isDisabled={saving}
            onChange={(bySchool) => put({ bySchool })}
          >
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              A escola define o valor das duas avaliações
            </Switch.Content>
            <Description>
              {shown.bySchool
                ? 'O mesmo em todas as turmas.'
                : 'Cada professor divide o quantitativo entre elas, em cada turma.'}
            </Description>
          </Switch>
        ) : null}
      </div>
      <div className="grid gap-4 @5xl:grid-cols-3">
        {shown.terms.map((term, index) => {
          const at = (index + 1) as 1 | 2 | 3;
          return (
            <TermPointsV1
              key={at}
              at={at}
              term={term}
              read={read.terms[index]!}
              problem={read.problems[at]!}
              names={saved.names}
              bySchool={shown.bySchool}
              hasActivities={saved.gradesOnSite || term.activities.length > 0}
              readOnly={readOnly}
              onChange={(change) =>
                put({
                  terms: shown.terms.map((other, place) =>
                    place === index ? { ...other, ...change } : other,
                  ),
                })
              }
            />
          );
        })}
      </div>
    </div>
  );
}

function YearPointsEditorV1({
  year,
  isActive,
  onAuthorizationLost,
}: Readonly<{ year: number; isActive: boolean; onAuthorizationLost: () => void }>) {
  const points = useYearPointsV1(year, isActive, onAuthorizationLost);
  const { saved, draft, failure, saving, dirty } = points;
  const [asking, setAsking] = useState(false);
  const base = useMemo(() => saved && draftOfV1(saved), [saved]);
  const shown = draft ?? base;
  const read = shown && saved && readDraftV1(shown, saved);
  const next = read?.value;
  const effects = saved && next ? effectsOfV1(saved, next) : null;
  const chip = chipOfV1(points);
  return (
    <Card aria-label="Valores das notas">
      <Card.Header className="flex-row items-center justify-between gap-3">
        <Card.Title>Valores das notas</Card.Title>
        {saved?.gradesOnSite ? (
          <Chip size="sm" color={chip.color} variant="soft">
            <Chip.Label aria-live="polite">{chip.label}</Chip.Label>
          </Chip>
        ) : null}
      </Card.Header>
      <Card.Content className="@container">
        {!shown && !failure ? <Skeleton className="h-64 rounded-xl" /> : null}
        {saved && shown && read ? (
          <PointsFormV1
            year={year}
            saved={saved}
            shown={shown}
            read={read}
            saving={saving}
            onChange={(change) => points.type({ ...shown, ...change })}
          />
        ) : null}
        {failure ? (
          <div role="alert" className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-danger">{failure}</span>
            {dirty ? null : (
              <Button size="sm" variant="secondary" onPress={() => void points.load()}>
                Tentar novamente
              </Button>
            )}
          </div>
        ) : null}
        {saved?.gradesOnSite ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="primary"
              isDisabled={!dirty || !next || saving}
              onPress={() => {
                if (Object.values(effects!).some(Boolean)) setAsking(true);
                else void points.save(next!);
              }}
            >
              Salvar
            </Button>
            <Button
              variant="secondary"
              isDisabled={!dirty || saving}
              onPress={() => points.discard()}
            >
              Descartar
            </Button>
          </div>
        ) : null}
        {effects ? (
          <AskToSaveV1
            year={year}
            effects={effects}
            isOpen={asking}
            onOpenChange={setAsking}
            onSave={() => void points.save(next!)}
          />
        ) : null}
      </Card.Content>
    </Card>
  );
}
