import { Button } from '@heroui/react';
import {
  comingLessons,
  pointsText,
  SCHOOL,
  type ClassTerm,
  type Grades,
  type SchoolClass,
  type Student,
  type Term,
} from '../school';
import { subjectName } from '../subjects';
import type { Scene } from './stage';
import { firstName, hasStarted, standingOf, stillToType } from './standing';

/** What the school can tell about all of the teacher's classes. */
const FACTS = [
  'dias',
  'lancadas',
  'media',
  'passaram',
  'maior',
  'faltas',
  'presentes',
  'aulas',
  'alunos',
] as const;
type FactId = (typeof FACTS)[number];
type Fact = Pick<Scene, 'big' | 'name' | 'children'>;

/** The order they come in, drawn again on each visit: none is repeated before all have been told. */
export const drawFacts = (): FactId[] => {
  const luck = crypto.getRandomValues(new Uint32Array(FACTS.length));
  return FACTS.map((id, index) => ({ id, luck: luck[index]! }))
    .sort((a, b) => a.luck - b.luck)
    .map(({ id }) => id);
};

/** What the number means, a detail and where it leads. */
const Words = ({
  title,
  detail,
  action,
  onPress,
}: Readonly<{ title: string; detail: string; action: string; onPress: () => void }>) => (
  <>
    <h2>{title}</h2>
    <p>{detail}</p>
    <Button size="sm" onPress={onPress}>
      {action}
    </Button>
  </>
);

/** How far the trimester is: its weeks, one by one. */
function TermWords({ term, onWeek }: Readonly<{ term: Term; onWeek: () => void }>) {
  return (
    <>
      <h2>{`${term.days === 1 ? 'dia' : 'dias'} para ${term.state === 'open' ? 'fechar' : 'começar'} o ${term.name}`}</h2>
      {term.week && term.weeks ? (
        <>
          <span className="th-weeks" aria-hidden="true">
            {Array.from({ length: term.weeks }, (_, week) => (
              <i key={week} data-past={week < term.week!} />
            ))}
          </span>
          <p>
            Semana {term.week} de {term.weeks}, até {term.day}
          </p>
        </>
      ) : (
        <p>Em {term.day}</p>
      )}
      <Button size="sm" onPress={onWeek}>
        Ver a semana
      </Button>
    </>
  );
}

const percent = (share: number) => `${Math.floor(share * 100)}%`;

/** Each class once, for whoever has the same one in more than one subject. */
const ROOMS = SCHOOL.classes.filter(
  ({ label }, at) => SCHOOL.classes.findIndex((group) => group.label === label) === at,
);
/** A class, with its subject when the teacher has it in more than one. */
const nameOf = ({ label, subject }: SchoolClass) =>
  ROOMS.length < SCHOOL.classes.length ? `${label} em ${subjectName(subject)}` : label;

/** What there is to tell now, in the order drawn. While the trimester is closed, nothing of marks. */
export function factsOf({
  now,
  order,
  grades,
  termOf,
  onClassroom,
  onGrades,
  onStudent,
  onWeek,
}: Readonly<{
  now: number;
  order: FactId[];
  grades: Grades;
  termOf: (group: string) => ClassTerm;
  onClassroom: (group: string) => void;
  onGrades: (group: string) => void;
  onStudent: (group: string, student: string) => void;
  onWeek: () => void;
}>) {
  if (!ROOMS.length) return [];
  const term = termOf(ROOMS[0]!.id);
  const peopleOf = (classes: SchoolClass[]) =>
    classes.flatMap((group) => grades[group.id]!.map((student) => ({ group, student })));
  /** What the students add up to in these classes, and the class with the most for its size. */
  const sumOf = (
    classes: SchoolClass[],
    value: (student: Student, group: SchoolClass) => number,
  ) => {
    const each = classes.map((group) => {
      const students = grades[group.id]!;
      const sum = students.reduce((so, student) => so + value(student, group), 0);
      return { ...group, sum, of: students.length, share: sum / Math.max(1, students.length) };
    });
    return {
      sum: each.reduce((so, group) => so + group.sum, 0),
      top: each.reduce((best, group) => (group.share > best.share ? group : best), each[0]!),
    };
  };
  const open = ({ id, label }: SchoolClass) => ({
    action: `Abrir o ${label}`,
    onPress: () => onClassroom(id),
  });
  const see = ({ group, student }: ReturnType<typeof peopleOf>[number]) => ({
    action: `Ver ${firstName(student)}`,
    onPress: () => onStudent(group.id, student.id),
  });

  const people = peopleOf(ROOMS);
  const absences = sumOf(ROOMS, (student) => student.absences ?? 0);
  const present = sumOf(ROOMS, (student) => (student.absences === 0 ? 1 : 0));
  const largest = ROOMS.reduce(
    (best, group) => (grades[group.id]!.length > grades[best.id]!.length ? group : best),
    ROOMS[0]!,
  );
  const today = comingLessons(now, 1).length;
  const tomorrow = comingLessons(now, 2).length - today;
  const facts: Partial<Record<FactId, Fact>> = {
    alunos: {
      big: String(people.length),
      name: 'alunos',
      children: (
        <Words
          title={`alunos nas suas ${ROOMS.length} turmas`}
          detail={`A maior é o ${largest.label}, com ${grades[largest.id]!.length}.`}
          {...open(largest)}
        />
      ),
    },
  };
  // Not with the school closed, on holiday or with the year over.
  if (comingLessons(now, 7).length)
    facts.aulas = {
      big: String(SCHOOL.lessons.length),
      name: 'aulas',
      children: (
        <Words
          title="aulas na sua semana"
          detail={`Hoje ainda são ${today} e amanhã, ${tomorrow}.`}
          action="Ver a semana"
          onPress={onWeek}
        />
      ),
    };
  if (term.days !== null)
    facts.dias = {
      big: String(term.days),
      name: term.days === 1 ? 'dia' : 'dias',
      children: <TermWords term={term} onWeek={onWeek} />,
    };
  if (people.some(({ student }) => student.absences !== null)) {
    facts.faltas = {
      big: String(absences.sum),
      name: 'faltas',
      children: (
        <Words
          title="faltas no mês nas suas turmas"
          detail={`A turma que mais falta é o ${absences.top.label}, com ${absences.top.sum}.`}
          {...open(absences.top)}
        />
      ),
    };
    facts.presentes = {
      big: String(present.sum),
      name: 'sem falta',
      children: (
        <Words
          title="alunos sem nenhuma falta no mês"
          detail={`A turma mais presente é o ${present.top.label}, com ${present.top.sum} deles.`}
          {...open(present.top)}
        />
      ),
    };
  }
  const graded = peopleOf(SCHOOL.classes);
  const standings = new Map(
    graded.map(({ group, student }) => [student, standingOf(student, termOf(group.id))] as const),
  );
  const pointsOf = (student: Student) => standings.get(student)!.sum ?? 0;
  if (graded.some(({ student }) => standings.get(student)!.sum !== null)) {
    const asked = SCHOOL.classes.map((group) => {
      const students = grades[group.id]!;
      const { parts } = termOf(group.id);
      const started = parts.filter(({ id }) => hasStarted(students, id)).length;
      return {
        group,
        of: started * students.length,
        missing: stillToType(group, students, termOf(group.id)),
      };
    });
    const missing = asked.reduce((sum, item) => sum + item.missing, 0);
    const most = asked.reduce(
      (best, item) => (item.missing > best.missing ? item : best),
      asked[0]!,
    );
    const passing = sumOf(SCHOOL.classes, (student) =>
      standings.get(student)!.level === 'passing' ? 1 : 0,
    );
    const passed = sumOf(SCHOOL.classes, (student) => (standings.get(student)!.missing ? 0 : 1));
    const best = graded.reduce(
      (so, item) => (pointsOf(item.student) > pointsOf(so.student) ? item : so),
      graded[0]!,
    );
    if (missing)
      facts.lancadas = {
        big: percent(1 - missing / asked.reduce((sum, { of }) => sum + of, 0)),
        name: 'lançadas',
        children: (
          <Words
            title="das notas que você começou já estão lançadas"
            detail={`Faltam ${missing}, ${most.missing} no ${nameOf(most.group)}.`}
            action={`Lançar no ${most.group.label}`}
            onPress={() => onGrades(most.group.id)}
          />
        ),
      };
    facts.media = {
      big: percent(passing.sum / graded.length),
      name: 'na média',
      children: (
        <Words
          title="dos seus alunos estão na média"
          detail={`O ${nameOf(passing.top)} vai melhor, com ${percent(passing.top.share)}.`}
          {...open(passing.top)}
        />
      ),
    };
    facts.passaram = {
      big: String(passed.sum),
      name: 'já passaram',
      children: (
        <Words
          title={`alunos já têm os ${pointsText(term.min)} pontos do ${term.name}`}
          detail={`No ${nameOf(passed.top)} já são ${passed.top.sum} de ${passed.top.of}.`}
          {...open(passed.top)}
        />
      ),
    };
    facts.maior = {
      big: pointsText(pointsOf(best.student)),
      name: 'maior nota',
      children: (
        <Words
          title={`pontos, a maior nota do ${term.name} até agora`}
          detail={`É de ${best.student.name}, do ${nameOf(best.group)}.`}
          {...see(best)}
        />
      ),
    };
  }
  return order.flatMap((id) => (facts[id] ? [{ id, ...facts[id] }] : []));
}
