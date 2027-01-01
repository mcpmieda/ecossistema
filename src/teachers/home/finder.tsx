import { SearchField } from '@heroui/react';
import { useMemo, useState } from 'react';
import { SCHOOL, type Grades, type SchoolClass, type Student } from '../school';
import { subjectName, subjectObjects } from '../subjects';
import { Face } from '../ui';
import { steady } from './steady';

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036fº°\s]/gu, '')
    .toLowerCase();

type Found = { id: string; group: SchoolClass; student: Student | null };
/** The classes, then the students, whose name has the text: seven at most. */
export function find(wanted: string, grades: Grades): Found[] {
  const classes = SCHOOL.classes
    .filter(
      ({ label, subject }) =>
        plain(label).startsWith(wanted) || plain(subjectName(subject)).startsWith(wanted),
    )
    .slice(0, 4)
    .map((group) => ({ id: group.id, group, student: null }));
  const students = SCHOOL.classes.flatMap((group) =>
    grades[group.id]!.filter(({ name }) => plain(name).includes(wanted)).map((student) => ({
      id: `${group.id}/${student.id}`,
      group,
      student,
    })),
  );
  return [...classes, ...students].slice(0, 7);
}

/** Reaches a student or a class without leaving the page. */
export const Finder = steady(function Finder({
  onFind,
  onClass,
  onStudent,
}: Readonly<{
  /** Who has the text in the name (`find`). It is asked and not given, for a grade not to draw this again. */
  onFind: (wanted: string) => Found[];
  onClass: (id: string) => void;
  onStudent: (group: string, student: string) => void;
}>) {
  const [text, setText] = useState('');
  const wanted = plain(text);
  const found = useMemo(() => (wanted ? onFind(wanted) : []), [wanted]);
  const choose = ({ group, student }: (typeof found)[number]) => {
    setText('');
    if (student) onStudent(group.id, student.id);
    else onClass(group.id);
  };
  return (
    <div className="th-finder">
      <SearchField
        aria-label="Achar aluno ou turma"
        value={text}
        onChange={setText}
        onSubmit={() => found[0] && choose(found[0])}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Aluno ou turma" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      {wanted ? (
        <ul>
          {found.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => choose(item)}>
                {item.student ? (
                  <Face student={item.student} size="sm" />
                ) : (
                  <img src={subjectObjects(item.group.subject)} alt="" />
                )}
                <span>
                  <strong>{item.student?.name ?? item.group.label}</strong>
                  <small>
                    {item.student ? `${item.group.label}, ` : ''}
                    {subjectName(item.group.subject)}
                  </small>
                </span>
              </button>
            </li>
          ))}
          {found.length ? null : (
            <li className="th-none">Ninguém com esse nome. Tente só o primeiro nome.</li>
          )}
        </ul>
      ) : null}
    </div>
  );
});
