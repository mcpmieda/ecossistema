import { Button } from '@heroui/react';
import type { Grades } from '../portal';
import {
  CLASSES,
  DEADLINES,
  LESSONS,
  lessonsOn,
  TODAY,
  total,
  type SchoolClass,
  type Student,
  type Term,
} from '../sample-data';
import { SUBJECTS } from '../subjects';
import type { Scene } from './stage';
import { firstName, short, standingOf } from './standing';

/** What the school can tell about all of the teacher's classes. */
const FACTS = [
  'dias',
  'lancadas',
  'media',
  'passaram',
  'maior',
  'faltas',
  'presentes',
  'novos',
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
      <h2>{`dias para ${term.week ? 'fechar' : 'abrir'} o ${term.name}`}</h2>
      {term.week ? (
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
const ROOMS = CLASSES.filter(
  ({ label }, at) => CLASSES.findIndex((group) => group.label === label) === at,
);
/** A class, with its subject when the teacher has it in more than one. */
const nameOf = ({ label, subject }: SchoolClass) =>
  ROOMS.length < CLASSES.length ? `${label} em ${SUBJECTS[subject].name}` : label;

/** What there is to tell now, in the order drawn. While the trimester is closed, nothing of marks. */
export function factsOf({
  order,
  grades,
  term,
  onClassroom,
  onGrades,
  onStudent,
  onWeek,
}: Readonly<{
  order: FactId[];
  grades: Grades;
  term: Term;
  onClassroom: (group: string) => void;
  onGrades: (group: string) => void;
  onStudent: (group: string, student: string) => void;
  onWeek: () => void;
}>) {
  const peopleOf = (classes: SchoolClass[]) =>
    classes.flatMap((group) => grades[group.id]!.map((student) => ({ group, student })));
  /** What the students add up to in these classes, and the class with the most for its size. */
  const sumOf = (classes: SchoolClass[], value: (student: Student) => number) => {
    const each = classes.map((group) => {
      const students = grades[group.id]!;
      const sum = students.reduce((so, student) => so + value(student), 0);
      return { ...group, sum, of: students.length, share: sum / students.length };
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
  const absences = sumOf(ROOMS, (student) => student.absences);
  const present = sumOf(ROOMS, (student) => (student.absences ? 0 : 1));
  const largest = ROOMS.reduce(
    (best, group) => (grades[group.id]!.length > grades[best.id]!.length ? group : best),
    ROOMS[0]!,
  );
  const newcomers = people.filter(({ student }) => student.newcomer);
  const newcomer = newcomers.at(-1);
  const arrived = newcomers.length === 1 ? 'aluno novo' : 'alunos novos';
  const facts: Partial<Record<FactId, Fact>> = {
    dias: {
      big: String(term.days),
      name: term.days === 1 ? 'dia' : 'dias',
      children: <TermWords term={term} onWeek={onWeek} />,
    },
    faltas: {
      big: String(absences.sum),
      name: 'faltas',
      children: (
        <Words
          title="faltas no mês nas suas turmas"
          detail={`A turma que mais falta é o ${absences.top.label}, com ${absences.top.sum}.`}
          {...open(absences.top)}
        />
      ),
    },
    presentes: {
      big: String(present.sum),
      name: 'sem falta',
      children: (
        <Words
          title="alunos sem nenhuma falta no mês"
          detail={`A turma mais presente é o ${present.top.label}, com ${present.top.sum} deles.`}
          {...open(present.top)}
        />
      ),
    },
    aulas: {
      big: String(LESSONS.length),
      name: 'aulas',
      children: (
        <Words
          title="aulas na sua semana"
          detail={`Hoje são ${lessonsOn(TODAY.weekday).length} e amanhã, ${lessonsOn(TODAY.weekday + 1).length}.`}
          action="Ver a semana"
          onPress={onWeek}
        />
      ),
    },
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
  if (newcomer)
    facts.novos = {
      big: String(newcomers.length),
      name: arrived,
      children: (
        <Words
          title={`${arrived} nas suas turmas`}
          detail={`Quem chegou por último: ${newcomer.student.name}, no ${newcomer.group.label}.`}
          {...see(newcomer)}
        />
      ),
    };
  if (term.week) {
    const graded = peopleOf(CLASSES);
    const { day, month } = DEADLINES[0]!;
    const missing = sumOf(CLASSES, (student) => (student.marks.avaliacao === null ? 1 : 0));
    const passing = sumOf(CLASSES, (student) =>
      standingOf(student, term).level === 'passing' ? 1 : 0,
    );
    const passed = sumOf(CLASSES, (student) => (standingOf(student, term).missing ? 0 : 1));
    const best = graded.reduce(
      (so, item) => ((total(item.student.marks) ?? 0) > (total(so.student.marks) ?? 0) ? item : so),
      graded[0]!,
    );
    if (missing.sum)
      facts.lancadas = {
        big: percent(1 - missing.sum / graded.length),
        name: 'lançadas',
        children: (
          <Words
            title="das notas da 1ª avaliação já lançadas"
            detail={`Faltam ${missing.sum} até ${day} de ${month}, ${missing.top.sum} no ${nameOf(missing.top)}.`}
            action={`Lançar no ${missing.top.label}`}
            onPress={() => onGrades(missing.top.id)}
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
          title={`alunos já têm os ${term.min} pontos do ${term.name}`}
          detail={`No ${nameOf(passed.top)} já são ${passed.top.sum} de ${passed.top.of}.`}
          {...open(passed.top)}
        />
      ),
    };
    facts.maior = {
      big: short(total(best.student.marks) ?? 0),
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
