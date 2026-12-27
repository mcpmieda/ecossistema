import { Button } from '@heroui/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import type { Go, Grades } from './portal';
import {
  classOf,
  clock,
  DAY_NAMES,
  going,
  LESSONS,
  MARKS,
  TODAY,
  weeklyLessons,
  type MarkId,
  type SchoolClass,
  type Term,
} from './sample-data';
import { SUBJECTS } from './subjects';
import { ClassCard } from './today';
import { Choices, ClassPhoto, ClosedTerm, Face, markOptions, Ring } from './ui';

const SHIFTS = [
  { id: 'todas', name: 'Todas' },
  { id: 'matutino', name: 'Manhã' },
  { id: 'vespertino', name: 'Tarde' },
];

export function Classes({
  classes,
  term,
  grades,
  go,
}: Readonly<{ classes: SchoolClass[]; term: Term; grades: Grades; go: Go }>) {
  const [shift, setShift] = useState('todas');
  const shown = classes.filter((group) => shift === 'todas' || group.shift === shift);
  return (
    <div className="tp-page">
      <header className="tp-page__head">
        <h1>Turmas</h1>
        <Choices label="Turno" options={SHIFTS} value={shift} onChange={setShift} />
      </header>
      <div className="tp-gallery">
        {shown.map((group) => (
          <ClassCard key={group.id} group={group} term={term} grades={grades} go={go} />
        ))}
      </div>
    </div>
  );
}

/** This class's next lesson, counting from now and round the week. */
const nextLesson = (group: SchoolClass, now: number) => {
  const lessons = LESSONS.filter((lesson) => lesson.group.id === group.id);
  const at = TODAY.weekday * 1440 + now;
  return lessons.find((lesson) => lesson.weekday * 1440 + lesson.end > at) ?? lessons[0]!;
};

const PEOPLE = [
  { id: 'todos', name: 'Todos' },
  { id: 'abaixo', name: 'Abaixo de 60%' },
  { id: 'faltas', name: 'Com faltas' },
];

export function ClassPage({
  id,
  now,
  term,
  grades,
  go,
  mark,
  onMarkId,
}: Readonly<{
  id: string;
  now: number;
  term: Term;
  grades: Grades;
  go: Go;
  mark: MarkId;
  onMarkId: (mark: MarkId) => void;
}>) {
  const group = classOf(id);
  const students = grades[group.id]!;
  const [people, setPeople] = useState('todos');
  const shares = students.map((student) => going(student.marks)).filter((share) => share !== null);
  const average = shares.reduce((sum, share) => sum + share, 0) / (shares.length || 1);
  const above = shares.filter((share) => share >= 60).length;
  const typed = students.filter((student) => student.marks[mark] !== null).length;
  const weekly = weeklyLessons(group.id);
  const lesson = nextLesson(group, now);
  const live = lesson.weekday === TODAY.weekday && lesson.start <= now && now < lesson.end;
  const shown = students.filter((student) =>
    people === 'abaixo'
      ? (going(student.marks) ?? 100) < 60
      : people === 'faltas'
        ? student.absences >= 3
        : true,
  );
  return (
    <div className="tp-page tp-class">
      <header className="tp-class__head">
        <Button isIconOnly variant="ghost" aria-label="Voltar" onPress={() => history.back()}>
          <ArrowLeft size={20} />
        </Button>
        <h1>
          {group.label} <span>{SUBJECTS[group.subject].name}</span>
        </h1>
      </header>

      <div className="tp-mosaic">
        <ClassPhoto group={{ ...group, crop: 0 }} large className="tp-mosaic__photo" />
        <div className="tp-tile">
          <span>Alunos</span>
          <strong>{students.length}</strong>
          <small>{weekly === 1 ? '1 aula' : `${weekly} aulas`} por semana</small>
        </div>
        <div className="tp-tile">
          <span>{live ? 'Em aula' : 'Próxima aula'}</span>
          <strong>{live ? 'Agora' : clock(lesson.start)}</strong>
          <small>{live ? `até ${clock(lesson.end)}` : DAY_NAMES[lesson.weekday]}</small>
        </div>
        <div className="tp-tile">
          <span>Aproveitamento</span>
          <strong>{shares.length ? `${Math.round(average)}%` : '–'}</strong>
          <small>dos pontos lançados</small>
        </div>
        <div className="tp-tile">
          <span>Com 60% ou mais</span>
          <strong>{shares.length ? above : '–'}</strong>
          <small>de {students.length} alunos</small>
        </div>
      </div>

      <div className="tp-class__body">
        <section>
          <header className="tp-win__head">
            <h2>Alunos</h2>
            <Choices label="Mostrar" options={PEOPLE} value={people} onChange={setPeople} />
          </header>
          <ul className="tp-people">
            {shown.map((student) => {
              const share = going(student.marks);
              return (
                <li key={student.id}>
                  <button type="button" onClick={() => go(`aluno/${group.id}/${student.id}`)}>
                    <Face name={student.name} tint={student.number} />
                    <p>
                      <strong>{student.name}</strong>
                      <span>
                        {share === null ? null : <b data-low={share < 60}>{Math.round(share)}%</b>}
                        {student.absences === 0
                          ? 'sem faltas'
                          : student.absences === 1
                            ? '1 falta'
                            : `${student.absences} faltas`}
                      </span>
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="tp-win tp-book">
          {term.week ? (
            <>
              <header>
                <Ring value={typed} of={students.length} size={56}>
                  {typed}
                </Ring>
                <p>
                  <strong>
                    {typed === students.length
                      ? 'Tudo lançado'
                      : `Faltam ${students.length - typed} notas`}
                  </strong>
                  <span>{MARKS.find(({ id }) => id === mark)!.name}</span>
                </p>
              </header>
              <Choices
                label="Avaliação"
                className="tp-choices--even"
                options={markOptions}
                value={mark}
                onChange={(next) => onMarkId(next as MarkId)}
              />
              <Button size="lg" fullWidth onPress={() => go(`notas/${group.id}`)}>
                Lançar notas
              </Button>
            </>
          ) : (
            <ClosedTerm term={term} />
          )}
        </aside>
      </div>
    </div>
  );
}
