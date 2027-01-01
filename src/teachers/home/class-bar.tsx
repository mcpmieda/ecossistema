import { createContext, use, type ReactNode } from 'react';
import { SCHOOL, type ClassTerm, type Grades, type SchoolClass, type Term } from '../school';
import { subjectName, subjectObjects } from '../subjects';
import { Choices } from '../ui';
import type { Tab } from './pages';
import { stillToType } from './standing';
import { steady } from './steady';

/*
 * What is chosen on the wall: the subject, the class and the trimester.
 */
const SUBJECT_IDS = [...new Set(SCHOOL.classes.map((group) => group.subject))];
/** With many classes the subject is chosen on its own. */
const BY_SUBJECT = SCHOOL.classes.length > 8;
const TERM_OPTIONS = SCHOOL.terms.map(({ id, name }) => ({
  id: String(id),
  name,
  node: (
    <span>
      {id}º<span> tri</span>
      <span>mestre</span>
    </span>
  ),
}));
const YEAR = { id: 'ano', name: 'Ano todo', node: <span>Ano</span> };
/** After them, in the grades page. */
const RECOVERY = {
  id: 'recuperacao',
  name: 'Recuperação final',
  node: (
    <span>
      Recup<span>eração</span>
    </span>
  ),
};
const SUBJECT_OPTIONS = SUBJECT_IDS.map((id) => ({
  id,
  name: subjectName(id),
  node: (
    <>
      <img src={subjectObjects(id)} alt="" />
      {subjectName(id)}
    </>
  ),
}));

/** The classes there are to choose from beside this one. */
export const classesBeside = ({ subject }: Pick<SchoolClass, 'subject'>) =>
  BY_SUBJECT ? SCHOOL.classes.filter((item) => item.subject === subject) : SCHOOL.classes;

/** Nothing with a few classes: they are all on the bar. */
export const SubjectChoices = steady(function SubjectChoices({
  group,
  onChange,
}: Readonly<{ group: SchoolClass; onChange: (id: string) => void }>) {
  if (!BY_SUBJECT) return null;
  return (
    <Choices
      label="Matéria"
      className="tp-choices--subjects"
      value={group.subject}
      options={SUBJECT_OPTIONS}
      onChange={(subject) => {
        const same = SCHOOL.classes.filter((item) => item.subject === subject);
        onChange((same.find(({ label }) => label === group.label) ?? same[0]!).id);
      }}
    />
  );
});

/** A trimester, the whole year or, without either, the final recoveries. */
export type TermPicked = Term | 'year' | undefined;
/** The trimesters, the year and, in the grades page once they begin, the final recoveries. */
export const TermChoices = steady(function TermChoices({
  tab,
  term,
  isYear,
  recovering,
  onChange,
}: Readonly<{
  tab: Tab;
  term: Term;
  isYear: boolean;
  recovering: boolean;
  onChange: (term: TermPicked) => void;
}>) {
  const recovers = tab === 'notas' && SCHOOL.recovery.state !== 'ahead';
  // The files are of no trimester.
  if (tab === 'nuvem' || tab === 'folha') return null;
  const seen = isYear ? YEAR.id : String(term.id);
  return (
    <Choices
      label="Trimestre"
      className="tp-choices--terms"
      value={recovering ? RECOVERY.id : seen}
      options={[...TERM_OPTIONS, YEAR, ...(recovers ? [RECOVERY] : [])]}
      onChange={(next) =>
        onChange(next === YEAR.id ? 'year' : SCHOOL.terms.find(({ id }) => String(id) === next))
      }
    />
  );
});

/** The class in a lesson, in place of how many grades it waits for. */
const NOW = 'agora';
/** What is happening or missing in each class, in their order. In words, to be the same while nothing changes, and out of
 * the buttons: for one that changes the library draws them all again. */
const Told = createContext('');
function Badge({ at }: Readonly<{ at: number }>) {
  const told = use(Told).split(' ')[at];
  if (told === NOW) return <em data-now="true">Agora</em>;
  return told === '0' ? null : <em title={`Faltam ${told} notas`}>{told}</em>;
}
/** The class buttons, with the subject's objects. */
const ClassChoices = steady(function ClassChoices({
  subject,
  value,
  onChange,
}: Readonly<{ subject: string; value: string; onChange: (id: string) => void }>) {
  const options = classesBeside({ subject }).map((group, at) => ({
    id: group.id,
    name: `${group.label}, ${subjectName(group.subject)}`,
    node: (
      <>
        {BY_SUBJECT ? null : <img src={subjectObjects(group.subject)} alt="" />}
        <p data-class={group.id}>
          {group.label}
          <small>{subjectName(group.subject)}</small>
        </p>
        <Badge at={at} />
      </>
    ),
  }));
  return (
    <Choices
      label="Turma"
      className="tp-choices--classes tr-classes"
      options={options}
      value={value}
      onChange={onChange}
    />
  );
});
/** The second line of the wall: the subject, the school (`children`) and the class, in the pages of one,
 * and on a phone the trimester. */
export function ClassBar({
  tab,
  phone,
  isOfClass,
  group,
  grades,
  termOf,
  current,
  children,
  terms,
  onChange,
}: Readonly<{
  tab: Tab;
  phone: boolean;
  /** The page is of one class. */
  isOfClass: boolean;
  group: SchoolClass;
  grades: Grades;
  termOf: (group: string) => ClassTerm;
  /** The class in a lesson now. */
  current: string | undefined;
  children: ReactNode;
  terms: ReactNode;
  onChange: (id: string) => void;
}>) {
  if (!isOfClass && !phone) return null;
  const classes = classesBeside(group);
  return (
    <div
      className="tp-where"
      data-subjects={BY_SUBJECT && isOfClass}
      data-full={classes.length % 8 === 0}
    >
      {isOfClass ? (
        <>
          <SubjectChoices group={group} onChange={onChange} />
          {children}
          <Told
            value={classes
              .map((one) =>
                one.id === current ? NOW : stillToType(one, grades[one.id]!, termOf(one.id)),
              )
              .join(' ')}
          >
            <ClassChoices subject={group.subject} value={group.id} onChange={onChange} />
          </Told>
        </>
      ) : null}
      {phone && !['mapa', 'escola'].includes(tab) ? terms : null}
    </div>
  );
}
