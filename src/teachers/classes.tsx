import { Button } from '@heroui/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import type { Go, Grades } from './portal';
import {
  classOf,
  CLASSES,
  clock,
  DAY_NAMES,
  going,
  LESSONS,
  MARKS,
  TODAY,
  weeklyLessons,
  type MarkId,
  type SchoolClass,
} from './sample-data';
import { SUBJECTS } from './subjects';
import { ClassCard, MARK_CHOICES, TERM_CHOICES } from './today';
import { ClassPhoto, Face, Picker, Ring } from './ui';

function Filters<Key extends string>({
  label,
  options,
  value,
  onChange,
}: Readonly<{
  label: string;
  options: readonly (readonly [Key, string])[];
  value: Key;
  onChange: (key: Key) => void;
}>) {
  return (
    <div className="tp-filters" role="group" aria-label={label}>
      {options.map(([key, name]) => (
        <button key={key} type="button" aria-pressed={key === value} onClick={() => onChange(key)}>
          {name}
        </button>
      ))}
    </div>
  );
}

const SHIFTS = [
  ['todas', 'Todas'],
  ['matutino', 'Manhã'],
  ['vespertino', 'Tarde'],
] as const;

export function Classes({ grades, go }: Readonly<{ grades: Grades; go: Go }>) {
  const [shift, setShift] = useState<(typeof SHIFTS)[number][0]>('todas');
  const shown = CLASSES.filter((group) => shift === 'todas' || group.shift === shift);
  return (
    <div className="tp-page">
      <header className="tp-page__head">
        <h1>Turmas</h1>
        <Filters label="Turno" options={SHIFTS} value={shift} onChange={setShift} />
      </header>
      <div className="tp-gallery">
        {shown.map((group) => (
          <ClassCard key={group.id} group={group} grades={grades} go={go} />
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
  ['todos', 'Todos'],
  ['abaixo', 'Abaixo de 60%'],
  ['faltas', 'Com faltas'],
] as const;

export function ClassPage({
  id,
  now,
  grades,
  go,
  pick,
  onPick,
}: Readonly<{
  id: string;
  now: number;
  grades: Grades;
  go: Go;
  pick: { term: string; mark: MarkId };
  onPick: (change: Partial<{ group: string; term: string; mark: MarkId }>) => void;
}>) {
  const group = classOf(id);
  const students = grades[group.id]!;
  const [people, setPeople] = useState<(typeof PEOPLE)[number][0]>('todos');
  const shares = students.map((student) => going(student.marks)).filter((share) => share !== null);
  const average = shares.reduce((sum, share) => sum + share, 0) / (shares.length || 1);
  const above = shares.filter((share) => share >= 60).length;
  const typed = students.filter((student) => student.marks[pick.mark] !== null).length;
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
          <small>{weeklyLessons(group.id)} aulas por semana</small>
        </div>
        <div className="tp-tile">
          <span>{live ? 'Em aula' : 'Próxima aula'}</span>
          <strong>{live ? 'Agora' : clock(lesson.start)}</strong>
          <small>{live ? `até ${clock(lesson.end)}` : DAY_NAMES[lesson.weekday]}</small>
        </div>
        <div className="tp-tile">
          <span>Aproveitamento</span>
          <strong>{Math.round(average)}%</strong>
          <small>dos pontos lançados</small>
        </div>
        <div className="tp-tile">
          <span>Com 60% ou mais</span>
          <strong>{above}</strong>
          <small>de {students.length} alunos</small>
        </div>
      </div>

      <div className="tp-class__body">
        <section>
          <header className="tp-win__head">
            <h2>Alunos</h2>
            <Filters label="Mostrar" options={PEOPLE} value={people} onChange={setPeople} />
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
                        {student.absences === 0
                          ? 'Sem faltas'
                          : student.absences === 1
                            ? '1 falta'
                            : `${student.absences} faltas`}
                      </span>
                    </p>
                    {share === null ? null : (
                      <small data-low={share < 60}>{Math.round(share)}%</small>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="tp-win tp-book">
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
              <span>{MARKS.find((mark) => mark.id === pick.mark)!.name}</span>
            </p>
          </header>
          <div className="tp-book__box">
            <Picker
              label="Trimestre"
              value={pick.term}
              choices={TERM_CHOICES}
              onChange={(term) => onPick({ term })}
            />
            <Picker
              label="Avaliação"
              value={pick.mark}
              choices={MARK_CHOICES}
              onChange={(mark) => onPick({ mark: mark as MarkId })}
            />
          </div>
          <Button size="lg" fullWidth onPress={() => go(`notas/${group.id}`)}>
            Lançar notas
          </Button>
        </aside>
      </div>
    </div>
  );
}
