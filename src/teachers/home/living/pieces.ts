import type { MeasureV1 } from '../../../../shared/teachers/assistant-v1';
import { isMissing, markOf, pointsText, type SchoolClass, type Student } from '../../school';
import type { Known } from '../answers';
import { begun, many, termsOf, together, type Period } from '../measures';
import {
  forAll,
  levelIn,
  MANY_ABSENCES,
  nameIn,
  passingShare,
  sumOf,
  total,
  type Level,
} from '../standing';
import type { Counted, Draws, OfClasses, Person } from './drawn';

/*
 * An answer is a board of pieces, each of one thing that the numbers say: the robot says it over the piece, and the piece
 * shows it. Which of them there are comes from what was measured and from what there is to tell, and never from the
 * question: a piece with nothing to say is not there.
 */
/** One of the bars of a piece: how long it is, from 0 to 1, and where the mark on it is. */
export type Bar = {
  id: string;
  name: string;
  text: string;
  share: number;
  mark?: number;
  /** The ones that the sentence is about. */
  isLit?: boolean;
  level?: Level;
};
export type Chart =
  /** One under the other, each with its name: of a few of them. */
  | { kind: 'bars'; bars: readonly Bar[] }
  /** Side by side: of many, or of what goes in an order. `mark` is at the same height in all of them. */
  | { kind: 'columns'; bars: readonly Bar[]; mark?: number }
  /** Each one from a trimester to the next, from 0 to 1. */
  | {
      kind: 'lines';
      names: readonly string[];
      lines: readonly {
        id: string;
        name: string;
        points: readonly (number | null)[];
        text: string;
      }[];
    }
  /** Some of all of them, and who they are, while they are a few. */
  | { kind: 'some'; some: number; all: number; people: readonly Somebody[] };
type Somebody = { group: SchoolClass; student: Student };
export type PieceId =
  | 'places'
  | 'terms'
  | 'against'
  | 'spread'
  | 'absences'
  | 'parts'
  | 'below'
  | 'blank'
  | 'classes'
  | 'who';
/** Some of whoever is in the answer, to be seen alone: each bar of the piece with the same `id`, all that it counts or,
 * with no drawing of it, a button of its own. How many they are is what the piece says of them. */
export type Choice = {
  id: string;
  name: string;
  /** "Só quem caiu". */
  say: string;
  /** What they are asked for by, out loud. */
  kind:
    'class' | 'up' | 'down' | 'same' | 'below' | 'near' | 'passing' | 'absent' | 'undone' | 'blank';
  /** "6A 12". */
  who: readonly string[];
  /** Only in this one of the two subjects of a class. */
  group?: string;
};
export type Piece = { id: PieceId; say: string; chart: Chart; choices?: readonly Choice[] };

const COUNTS = new Set<MeasureV1['of']>(['absences', 'undone', 'blank']);
/** Of a list with more than these, nobody is told one by one. */
export const FEW = 8;
const shareText = (share: number) => `${Math.round(share)}%`;
const points = (value: number) => `${pointsText(value)} ${value === 1 ? 'ponto' : 'pontos'}`;
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const mean = (values: readonly number[]) => (values.length ? total(values) / values.length : null);
const idOf = ({ group, student }: Somebody) => `${group.label} ${student.number}`;
/** Each student once, whatever the subjects. */
const once = <One extends Somebody>(all: readonly One[]) => [
  ...new Map(all.map((one) => [idOf(one), one])).values(),
];
/** How each of them is called, among them. */
const namesOf = (people: readonly Somebody[]) => {
  const students = people.map(({ student }) => student);
  return ({ student }: Somebody) => nameIn(student, students);
};
const standingOf = ({ group, student }: Somebody, period: Period) =>
  sumOf(student, termsOf(group, period), period);

const ofClass = (label: string, people: readonly Somebody[]): Choice => ({
  id: label,
  kind: 'class',
  name: label,
  say: `o ${label}`,
  who: once(people).map(idOf),
});
/** All that a piece counts. */
const ofAll = (
  kind: Choice['kind'],
  name: string,
  say: string,
  people: readonly Somebody[],
): Choice => ({ id: kind, kind, name, say, who: people.map(idOf) });

/** The trimesters there are grades in, up to the one the answer is of. */
const untilNow = (period: Period) =>
  begun().filter(({ id }) => period === 'year' || id <= Number(period));

/** In which classes they are: of a list, how many of it are in each and, of whoever meets something, how much of the class
 * that is. */
function places(people: readonly Somebody[], all: readonly Somebody[], isRanked: boolean) {
  const sizes = new Map<string, number>();
  for (const { group } of once(all)) sizes.set(group.label, (sizes.get(group.label) ?? 0) + 1);
  if (sizes.size < 2 || people.length < 3) return null;
  const each = [...sizes]
    .map(([label, size]) => ({
      label,
      size,
      some: people.filter(({ group }) => group.label === label).length,
    }))
    .filter(({ some }) => some || !isRanked)
    .sort((a, b) => b.some / (isRanked ? 1 : b.size) - a.some / (isRanked ? 1 : a.size));
  const [first] = each;
  const last = each.at(-1)!;
  const top = each.filter(({ some, size }) => some / size === first!.some / first!.size);
  const bars = each.map(({ label, size, some }) => ({
    id: label,
    name: label,
    text: String(some),
    share: some / (isRanked ? first!.some : size),
    isLit: isRanked
      ? some === first!.some && first!.some > 1
      : top.some((one) => one.label === label),
  }));
  const most = each.filter(({ some }) => some === first!.some);
  const labels = capital(together.format(most.map(({ label }) => `o ${label}`)));
  let say = `${labels} tem ${first!.some} dos ${people.length}`;
  if (most.length > 1) say = `${labels} têm ${first!.some} dos ${people.length} cada um`;
  if (isRanked && first!.some === 1) say = `São de ${each.length} turmas diferentes`;
  if (!isRanked) {
    say = `O ${first!.label} é onde há mais: ${first!.some} de ${first!.size}`;
    const few = last.some ? `só ${last.some}` : 'ninguém';
    if (last.some / last.size < first!.some / first!.size) say += `. No ${last.label}, ${few}`;
  }
  const choices = each.map(({ label }) =>
    ofClass(
      label,
      people.filter(({ group }) => group.label === label),
    ),
  );
  return {
    id: 'places',
    say: `${say}.`,
    chart: { kind: 'columns', bars },
    choices,
  } satisfies Piece;
}

/** From a trimester to the one after it, the last two with a grade. */
function movedIn(shares: readonly (number | null)[]): number | null {
  const [before, now] = shares.filter((share) => share !== null).slice(-2);
  return before === undefined || now === undefined ? null : Math.round(now) - Math.round(before);
}
function waysOf(all: readonly { one: Somebody; moved: number | null }[]): Choice[] {
  const where = (isIt: (moved: number) => boolean) =>
    all.filter(({ moved }) => moved !== null && isIt(moved)).map(({ one }) => idOf(one));
  return [
    { id: 'up', kind: 'up', name: 'Subiram', say: 'quem subiu', who: where((moved) => moved > 0) },
    {
      id: 'down',
      kind: 'down',
      name: 'Caíram',
      say: 'quem caiu',
      who: where((moved) => moved < 0),
    },
    {
      id: 'same',
      kind: 'same',
      name: 'Na mesma',
      say: 'quem ficou na mesma',
      who: where((moved) => !moved),
    },
  ];
}
const movedText = (moved: number | null) => {
  if (!moved) return '=';
  return `${moved > 0 ? '+' : '−'}${Math.abs(moved)}%`;
};
/** From one trimester to the next: who went up and who went down or, of many, all of them together. */
function terms(people: readonly Somebody[], period: Period): Piece | null {
  const seen = untilNow(period);
  if (seen.length < 2) return null;
  const sharesIn = (one: Somebody) =>
    seen.map(({ id }) => standingOf(one, String(id) as Period)?.share ?? null);
  const names = seen.map(({ id }) => `${id}º tri`);
  const last = names.at(-1)!;
  const ways = people.map((one) => {
    const shares = sharesIn(one);
    return { one, shares, moved: movedIn(shares) };
  });
  const choices = waysOf(ways);
  if (people.length > FEW) {
    const all = ways.map(({ shares }) => shares);
    const means = seen.map((_, at) => mean(all.flatMap((shares) => shares[at] ?? [])));
    const [before, now] = means.slice(-2);
    if (before == null || now == null) return null;
    const moved = Math.round(now) - Math.round(before);
    const way = moved > 0 ? 'Juntos, eles subiram' : 'Juntos, eles caíram';
    return {
      id: 'terms',
      say: moved
        ? `${way} de ${shareText(before)} para ${shareText(now)} de um trimestre para o outro.`
        : `Juntos, eles ficaram em ${shareText(now)} nos dois últimos trimestres.`,
      chart: {
        kind: 'columns',
        bars: means.flatMap((share, at) =>
          share === null
            ? []
            : [
                {
                  id: names[at]!,
                  name: names[at]!,
                  text: shareText(share),
                  share: share / 100,
                  isLit: names[at] === last,
                },
              ],
        ),
      },
      choices,
    };
  }
  const called = namesOf(people);
  // As tall as the room there is between the least and the most of them.
  const every = ways.flatMap(({ shares }) => shares.filter((share) => share !== null));
  const low = Math.min(...every);
  const room = Math.max(20, Math.max(...every) - low);
  const moving = ways.filter(({ moved }) => moved !== null).sort((a, b) => b.moved! - a.moved!);
  const [up] = moving;
  const down = moving.at(-1);
  if (!up || !down) return null;
  const said = [
    up.moved! > 0 && `${called(up.one)} subiu ${up.moved}%`,
    down.moved! < 0 && `${called(down.one)} caiu ${-down.moved!}%`,
  ].filter((text) => text !== false);
  return {
    id: 'terms',
    say: said.length
      ? `${said.join(' e ')} no último trimestre.`
      : 'Ninguém mudou no último trimestre.',
    chart: {
      kind: 'lines',
      names,
      lines: ways.map(({ one, shares, moved }) => ({
        id: idOf(one),
        name: called(one),
        points: shares.map((share) => (share === null ? null : (share - low) / room)),
        text: movedText(moved),
      })),
    },
    choices,
  };
}

/** Each of them beside the average of their own class. */
function against(people: readonly Somebody[], all: readonly Somebody[], period: Period) {
  if (people.length > FEW) return null;
  const means = new Map<string, number | null>();
  for (const { group } of people)
    if (!means.has(group.id))
      means.set(
        group.id,
        mean(
          all
            .filter((one) => one.group.id === group.id)
            .flatMap((one) => standingOf(one, period)?.share ?? []),
        ),
      );
  const called = namesOf(people);
  const rows = people.flatMap((one) => {
    const own = standingOf(one, period);
    const of = means.get(one.group.id);
    return own && of != null
      ? [{ one, share: own.share, of, far: Math.round(own.share - of) }]
      : [];
  });
  if (!rows.length) return null;
  const [most] = [...rows].sort((a, b) => Math.abs(b.far) - Math.abs(a.far));
  const isOver = rows.every(({ far }) => far > 0);
  const isUnder = rows.every(({ far }) => far < 0);
  const { one, far } = most!;
  const side = far > 0 ? 'acima' : 'abaixo';
  const its = `${called(one)} está ${Math.abs(far)}% ${side} do ${one.group.label}`;
  let say = `${its}, a maior distância da média da turma.`;
  if (rows.length > 1 && (isOver || isUnder))
    say = `Todos ${side} da média da própria turma. ${its}.`;
  if (!far) say = 'Estão na média da própria turma.';
  return {
    id: 'against',
    say,
    chart: {
      kind: 'bars',
      bars: rows.map(({ one: own, share, of }) => ({
        id: idOf(own),
        name: called(own),
        text: shareText(share),
        share: share / 100,
        mark: of / 100,
        isLit: own === one,
      })),
    },
  } satisfies Piece;
}

const STEPS = 10;
/** Everybody that was looked at, from the least to the most of what was graded, and where the ones of the answer are. */
function spread(
  people: readonly Somebody[],
  all: readonly Somebody[],
  period: Period,
): Piece | null {
  const own = new Set(people.map(idOf));
  const everyone = once(all).flatMap((one) => {
    const of = standingOf(one, period);
    return of ? [{ id: idOf(one), share: of.share, missing: of.missing, below: of.below }] : [];
  });
  if (everyone.length < FEW) return null;
  const stepOf = (share: number) => Math.min(STEPS - 1, Math.floor(share / STEPS));
  const steps = Array.from({ length: STEPS }, (_, at) =>
    everyone.filter(({ share }) => stepOf(share) === at),
  );
  const most = Math.max(...steps.map(({ length }) => length));
  const ofOwn = everyone.filter(({ id }) => own.has(id));
  const least = Math.min(...ofOwn.map(({ share }) => share));
  const low = ofOwn.filter((one) => one.below);
  const close = low.filter(({ missing }) => missing <= 3);
  const near = close.length;
  const closest = Math.min(...ofOwn.map(({ missing }) => missing));
  const middle = shareText(mean(everyone.map(({ share }) => share))!);
  const isWhole = ofOwn.length === everyone.length;
  const below = everyone.filter((one) => one.below).length;
  const are = near === 1 ? 'está' : 'estão';
  let say = `A média dos ${everyone.length} é ${middle}; estes têm ${shareText(least)} ou mais.`;
  if (isWhole)
    say = below
      ? `${below} de ${everyone.length} estão abaixo do mínimo, e a média é ${middle}.`
      : `Ninguém abaixo do mínimo, e a média é ${middle}.`;
  else if (ofOwn.every((one) => one.below))
    say = near
      ? `${near} ${are} a 3 pontos ou menos do mínimo: dá para recuperar logo.`
      : `O mais perto do mínimo ainda precisa de ${points(closest)}. A média dos ${everyone.length} é ${middle}.`;
  return {
    id: 'spread',
    say,
    chart: {
      kind: 'columns',
      bars: steps.map((some, at) => ({
        id: String(at),
        name: `${at * STEPS}%`,
        text: some.length ? String(some.length) : '',
        share: some.length / most,
        isLit: some.some(({ id }) => own.has(id)) && !isWhole,
        level: isWhole ? levelAt(at, people[0]!, period) : undefined,
      })),
    },
    choices: [
      {
        id: 'below',
        kind: 'below',
        name: 'Abaixo',
        say: 'quem está abaixo do mínimo',
        who: low.map(({ id }) => id),
      },
      {
        id: 'near',
        kind: 'near',
        name: 'Quase lá',
        say: 'quem está a 3 pontos ou menos do mínimo',
        who: close.map(({ id }) => id),
      },
      {
        id: 'passing',
        kind: 'passing',
        name: 'No mínimo',
        say: 'quem está no mínimo ou acima',
        who: ofOwn.filter((one) => !one.below).map(({ id }) => id),
      },
    ],
  };
}
const levelAt = (step: number, { group }: Somebody, period: Period): Level => {
  const [term] = termsOf(group, period);
  return term && (step + 1) * STEPS <= passingShare(term) ? 'below' : 'passing';
};

/** The absences of the month, when that is not what was asked. */
function absences(people: readonly Somebody[]): Piece | null {
  const known = people.filter(({ student }) => student.absences !== null);
  if (!known.length) return null;
  const often = known
    .filter(({ student }) => student.absences! >= MANY_ABSENCES)
    .sort((a, b) => b.student.absences! - a.student.absences!);
  const most = Math.max(...known.map(({ student }) => student.absences!));
  const called = namesOf(often);
  let say = `${often.length} deles também faltaram ${MANY_ABSENCES} vezes ou mais neste mês.`;
  if (often.length === 1) say = `${called(often[0]!)} também tem ${many(most, 'falta')} no mês.`;
  if (!often.length)
    say = most
      ? `Nenhum deles passa de ${many(most, 'falta')} no mês.`
      : 'Nenhum deles faltou neste mês.';
  return {
    id: 'absences',
    say,
    chart: { kind: 'some', some: often.length, all: known.length, people: often.slice(0, FEW) },
    choices: [
      ofAll('absent', 'Com faltas', `quem tem ${MANY_ABSENCES} faltas ou mais no mês`, often),
    ],
  };
}
/** How many of whoever misses lessons, or has not done something, are also below. */
function below(people: readonly Somebody[], period: Period): Piece | null {
  const known = people.filter((one) => standingOf(one, period));
  const low = known
    .filter((one) => standingOf(one, period)!.below)
    .sort((a, b) => standingOf(b, period)!.missing - standingOf(a, period)!.missing);
  if (!known.length) return null;
  const called = namesOf(low);
  let say = `${low.length} dos ${known.length} também estão abaixo do mínimo.`;
  if (low.length === known.length && low.length > 1) say = 'Todos também estão abaixo do mínimo.';
  if (low.length === 1)
    say = `${called(low[0]!)} também está abaixo do mínimo: faltam ${pointsText(standingOf(low[0]!, period)!.missing)}.`;
  if (!low.length) say = 'As notas deles vão bem: ninguém abaixo do mínimo.';
  return {
    id: 'below',
    say,
    chart: { kind: 'some', some: low.length, all: known.length, people: low.slice(0, FEW) },
    choices: [ofAll('below', 'Abaixo', 'quem está abaixo do mínimo', low)],
  };
}

/** Two that are closer than this are the same. */
const ALIKE = 0.05;
type OfPart = {
  name: string;
  share: number | null;
  /** Who they are. */
  missing: string[];
  undone: string[];
  of: number;
};
/** Each assessment, by its name in all of their classes: what they got of it, and how many have none or did not do it. */
function partsOf(people: readonly Somebody[], period: Period): OfPart[] {
  const isOfTerms = period === 'year' && begun().length > 1;
  const all = people.flatMap(({ group, student }) =>
    termsOf(group, period).flatMap((term) =>
      forAll(term).map((part) => ({
        id: idOf({ group, student }),
        name: isOfTerms ? inTerm(part.name, term.id) : part.name,
        mark: markOf(student, part.id),
        max: part.max,
        isMissing: isMissing(student, part),
      })),
    ),
  );
  return [...new Set(all.map(({ name }) => name))].map((name) => {
    const own = all.filter((one) => one.name === name);
    const got = own
      .filter(({ mark, max }) => mark !== null && max)
      .map(({ mark, max }) => (typeof mark === 'number' ? mark : 0) / max!);
    return {
      name,
      share: mean(got),
      missing: own.filter((one) => one.isMissing).map(({ id }) => id),
      undone: own.filter(({ mark }) => mark === 'NF').map(({ id }) => id),
      of: own.length,
    };
  });
}
/** Where they lost the most, or what they have not done. */
function parts(people: readonly Somebody[], of: MeasureV1['of'], period: Period): Piece | null {
  const all = partsOf(people, period);
  if (of === 'undone' || of === 'blank') {
    const key = of === 'undone' ? 'undone' : 'missing';
    const some = all.filter((one) => one[key].length).sort((a, b) => b[key].length - a[key].length);
    const [most, ...others] = some;
    // Of one alone it is what was asked already.
    if (!most || !others.length) return null;
    const what = of === 'undone' ? 'não fizeram' : 'estão sem nota';
    return {
      id: 'parts',
      say: `${most.name} é a que mais falta: ${most[key].length} ${what}.`,
      chart: {
        kind: 'bars',
        bars: some.slice(0, FEW).map((one) => ({
          id: one.name,
          name: one.name,
          text: String(one[key].length),
          share: one[key].length / most[key].length,
          isLit: one === most,
        })),
      },
      choices: some.slice(0, FEW).map((one) => ({
        id: one.name,
        kind: of,
        name: one.name,
        say: `quem ${of === 'undone' ? 'não fez' : 'está sem nota em'} ${one.name}`,
        who: one[key],
      })),
    };
  }
  const graded = all.filter((one) => one.share !== null).sort((a, b) => a.share! - b.share!);
  const [worst] = graded;
  const best = graded.at(-1);
  if (!worst || !best || worst === best) return null;
  const [low, high] = [worst, best].map(({ share }) => shareText(share! * 100));
  const isLevel = best.share! - worst.share! < ALIKE;
  const near = low === high ? low : `de ${low} a ${high}`;
  return {
    id: 'parts',
    say: isLevel
      ? `Vão quase igual em todas: ${near} do valor de cada uma.`
      : `O que mais pesa é ${worst.name}: ${low} do valor. O melhor é ${best.name}, com ${high}.`,
    chart: {
      kind: 'bars',
      bars: graded.slice(0, FEW).map((one) => ({
        id: one.name,
        name: one.name,
        text: shareText(one.share! * 100),
        share: one.share!,
        isLit: one === worst && !isLevel,
      })),
    },
  };
}
/** What is still to be typed in a class. */
function blank(people: readonly Somebody[], period: Period): Piece | null {
  const some = partsOf(people, period)
    .filter(({ missing }) => missing.length)
    .sort((a, b) => b.missing.length - a.missing.length);
  if (!some.length) return null;
  const isWhole = ({ missing, of }: OfPart) => missing.length === of;
  const left = some.filter((one) => !isWhole(one));
  const none = some.filter(isWhole).map(({ name }) => name);
  const sum = total(left.map(({ missing }) => missing.length));
  const said = [
    sum && `${sum === 1 ? 'Falta' : 'Faltam'} ${many(sum, 'nota')} por lançar`,
    none.length && `${together.format(none)} ainda sem nenhuma`,
  ].filter(Boolean);
  return {
    id: 'blank',
    say: `${said.join('; ')}.`,
    chart: {
      kind: 'bars',
      bars: some.slice(0, FEW).map((one) => ({
        id: one.name,
        name: one.name,
        text: String(one.missing.length),
        share: one.missing.length / one.of,
        isLit: !isWhole(one),
      })),
    },
    choices: some.slice(0, FEW).map(({ name, missing }) => ({
      id: name,
      kind: 'blank',
      name,
      say: `quem está sem nota em ${name}`,
      who: missing,
    })),
  };
}

const there = (some: readonly (Piece | null)[]) => some.filter((one) => one !== null);
/** As many as are seen of them: with more the page is long, and says less. */
const MOST = 4;
/** The first ones, and whatever else the robot told of. */
export const shownOf = (
  pieces: readonly Piece[],
  told: Readonly<Partial<Record<PieceId, string>>>,
) => pieces.filter(({ id }, at) => at < MOST || told[id]);
function ofStudents({ seen, measure, period, isRanked, isNamed }: Counted): Piece[] {
  const people = once(seen.filter(({ fits }) => fits));
  const { of } = measure;
  // Of the ones who were named, the class is not news.
  const classes = isNamed ? null : places(people, seen, isRanked);
  if (COUNTS.has(of))
    return there([
      of === 'absences' ? null : parts(people, of, period),
      below(people, period),
      classes,
      of === 'absences' ? null : absences(people),
      terms(people, period),
    ]);
  const isLow = ['missing', 'below', 'failed', 'missed', 'recovery', 'pending'].includes(of);
  if (isLow)
    return there([
      classes,
      parts(people, of, period),
      spread(people, seen, period),
      absences(people),
      terms(people, period),
    ]);
  return there([
    terms(people, period),
    against(people, seen, period),
    classes,
    spread(people, seen, period),
    absences(people),
    parts(people, of, period),
  ]);
}

/** All of the classes, in the order of the answer. */
function ladder({ rows, measure }: OfClasses): Piece | null {
  const values = rows.map(({ value }) => value ?? 0);
  const most = Math.max(...values.map(Math.abs));
  const [first, second] = rows;
  if (!first || !second || !most) return null;
  const average = mean(values)!;
  const isCount = COUNTS.has(measure.of) || values.every(Number.isInteger);
  const isShare = first.share !== null;
  const shown = (value: number) => {
    if (isShare) return shareText(value);
    return isCount ? String(Math.round(value)) : pointsText(value);
  };
  const next = values[0] === values[1] ? 'tem o mesmo' : `tem ${shown(values[1]!)}`;
  return {
    id: 'classes',
    say: `O ${first.group.label} vem primeiro, com ${shown(values[0]!)}; o ${second.group.label} ${next}. A média das turmas é ${shown(average)}.`,
    chart: {
      kind: 'columns',
      mark: average / most,
      bars: rows.map(({ group, value, text: said }) => ({
        id: group.id,
        name: group.label,
        text: value === undefined ? said : shown(value),
        share: Math.abs(value ?? 0) / most,
        isLit: group === first.group,
      })),
    },
    choices: rows.map(({ group, all }) => ({
      ...ofClass(group.label, all),
      id: group.id,
      group: group.id,
    })),
  };
}
/** Of all of the classes, who has the most of it. */
function who({ rows, measure }: OfClasses): Piece | null {
  const people = once(rows.flatMap((row) => row.people));
  const first = people.filter(({ value }) => value !== null).sort((a, b) => b.value! - a.value!);
  const [most] = first;
  if (!most?.value) return null;
  const everyone = total(rows.map(({ group }) => group.students.length));
  const isOfDays = measure.of === 'absences';
  const word = isOfDays ? 'faltaram no mês' : 'ainda não têm o mínimo';
  const times = most.value === 1 ? 'vez' : 'vezes';
  const its = isOfDays
    ? `é quem mais falta: ${most.value} ${times}`
    : `é quem está mais longe: faltam ${points(most.value)}`;
  return {
    id: 'who',
    say: `${people.length} de ${everyone} alunos ${word}. ${most.student.name.split(' ').slice(0, 2).join(' ')}, do ${most.group.label}, ${its}.`,
    chart: { kind: 'some', some: people.length, all: everyone, people: first.slice(0, FEW) },
    choices: [
      ...(isOfDays ? [ofAll('absent', 'Com falta', 'quem faltou no mês', people)] : []),
      ...(measure.of === 'missing'
        ? [ofAll('below', 'Abaixo', 'quem ainda não tem o mínimo', people)]
        : []),
    ],
  };
}
function ofClasses(draws: OfClasses, { grades }: Known): Piece[] {
  const { rows, measure, period } = draws;
  const [{ group }] = rows as [OfClasses['rows'][number]];
  if (rows.length > 1) return there([ladder(draws), who(draws)]);
  const everyone = grades[group.id]!.map((student) => ({ group, student }));
  const all = [
    spread(everyone, everyone, period),
    parts(everyone, 'sum', period),
    terms(everyone, period),
    blank(everyone, period),
    absencesOf(everyone),
  ];
  const isOf = (one: Piece | null) =>
    one !== null && one.id === (COUNTS.has(measure.of) ? measure.of : 'spread');
  // What was asked comes first.
  return there([...all.filter(isOf), ...all.filter((one) => !isOf(one))]);
}
/** The absences of a whole class. */
function absencesOf(people: readonly Somebody[]): Piece | null {
  const known = people
    .filter(({ student }) => student.absences)
    .sort((a, b) => b.student.absences! - a.student.absences!);
  const sum = total(known.map(({ student }) => student.absences!));
  if (!sum) return null;
  const first = known.slice(0, 5);
  const called = namesOf(first);
  const ofTwo = total(first.slice(0, 2).map(({ student }) => student.absences!));
  return {
    id: 'absences',
    say:
      known.length > 2
        ? `${many(sum, 'falta')} no mês, e ${ofTwo} são de ${together.format(first.slice(0, 2).map(called))}.`
        : `${many(sum, 'falta')} no mês.`,
    chart: {
      kind: 'bars',
      bars: first.map((one, at) => ({
        id: idOf(one),
        name: called(one),
        text: String(one.student.absences),
        share: one.student.absences! / first[0]!.student.absences!,
        isLit: at < 2,
      })),
    },
    choices: [ofAll('absent', 'Com falta', 'quem faltou no mês', known)],
  };
}
/** All the pieces there may be of an answer, the first one the most of what was asked. */
export function piecesOf(draws: Exclude<Draws, { kind: 'student' }>, known: Known): Piece[] {
  const pieces = draws.kind === 'students' ? ofStudents(draws.counted) : ofClasses(draws, known);
  const all = once(
    draws.kind === 'students'
      ? draws.counted.seen.filter(({ fits }) => fits)
      : draws.rows.flatMap((row) => row.all),
  ).length;
  // Nobody, or everybody, is not some of them.
  return pieces.map(({ choices = [], ...piece }) => ({
    ...piece,
    choices: choices.filter(({ who: some }) => some.length && some.length < all),
  }));
}

/** What there is of each one, beside what was asked. */
type Details = {
  /** Of the year, each trimester. */
  terms: Bar[];
  /** Each assessment. */
  marks: Bar[];
  /** In a few words, one thing each. */
  facts: { text: string; level?: Level }[];
  /** What the robot says of them. */
  say: string;
};
export function detailsOf({ group, student }: Person, period: Period): Details {
  const seen = untilNow(period);
  const isOfYear = period === 'year' && seen.length > 1;
  const sharesOf = seen.map(({ id }) => standingOf({ group, student }, String(id) as Period));
  const own = termsOf(group, period).flatMap((term) =>
    forAll(term).map((part) => ({ term, part })),
  );
  const marks = own.map(({ term, part }) => {
    const mark = markOf(student, part.id);
    const name = isOfYear ? inTerm(part.name, term.id) : part.name;
    return { part: { ...part, name }, mark, level: levelIn(mark, part, term) };
  });
  const ofTerms = seen.map(({ id }, at): Bar => {
    const of = sharesOf[at] ?? null;
    return {
      id: String(id),
      name: `${id}º tri`,
      text: of ? pointsText(of.sum) : '–',
      share: (of?.share ?? 0) / 100,
      level: levelOfSum(of),
    };
  });
  const ofMarks = marks.map(({ part, mark, level }): Bar => ({
    id: part.id,
    name: part.name,
    text: textOf(mark),
    share: part.max && typeof mark === 'number' ? mark / part.max : 0,
    level,
  }));
  const of = standingOf({ group, student }, period);
  const facts: Details['facts'] = [];
  if (of)
    facts.push(
      of.missing
        ? {
            text: `faltam ${pointsText(of.missing)} para o mínimo`,
            level: of.below ? 'below' : undefined,
          }
        : { text: 'já tem o mínimo', level: 'passing' },
    );
  if (student.absences !== null)
    facts.push({
      text: student.absences ? `${many(student.absences, 'falta')} no mês` : 'nenhuma falta no mês',
      level: student.absences >= MANY_ABSENCES ? 'below' : undefined,
    });
  return {
    terms: isOfYear ? ofTerms : [],
    marks: ofMarks,
    facts,
    say: sayingOf(marks, sharesOf),
  };
}
/** Of the year, each assessment says its trimester. */
const inTerm = (name: string, term: number) => `${name} (${term}º tri)`;
const textOf = (mark: ReturnType<typeof markOf>) => {
  if (mark === null) return '–';
  return mark === 'NF' ? 'não fez' : pointsText(mark);
};
const levelOfSum = (of: ReturnType<typeof sumOf>): Level => {
  if (!of) return 'none';
  return of.below ? 'below' : 'passing';
};
type Marked = { part: { name: string; max: number | null }; mark: ReturnType<typeof markOf> };
/** "O melhor é Prova, 8,0 de 10; onde mais perdeu, Simulado, 2,0 de 5." */
export function sayingOf(
  marks: readonly Marked[],
  sums: readonly ReturnType<typeof sumOf>[],
): string {
  const graded = marks
    .filter(({ part, mark }) => part.max && typeof mark === 'number')
    .map(({ part, mark }) => ({ name: part.name, mark: mark as number, max: part.max! }))
    .sort((a, b) => b.mark / b.max - a.mark / a.max);
  const undone = marks.filter(({ mark }) => mark === 'NF').map(({ part }) => part.name);
  const [best] = graded;
  const worst = graded.at(-1);
  const of = ({ name, mark, max }: (typeof graded)[number]) =>
    `${name}, ${pointsText(mark)} de ${pointsText(max)}`;
  const said: string[] = [];
  const [before, now] = sums.filter((one) => one !== null).slice(-2);
  if (before && now) {
    const moved = Math.round(now.share) - Math.round(before.share);
    if (moved)
      said.push(`${moved > 0 ? 'Subiu' : 'Caiu'} ${Math.abs(moved)}% no último trimestre.`);
  }
  if (best && worst && best !== worst && best.mark / best.max > worst.mark / worst.max)
    said.push(`Foi melhor em ${of(best)}; perdeu mais em ${of(worst)}.`);
  else if (best) said.push(`Tem ${of(best)}.`);
  if (undone.length) said.push(`Não fez ${together.format(undone)}.`);
  return said.join(' ');
}
