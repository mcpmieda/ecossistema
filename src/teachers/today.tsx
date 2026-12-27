import { Button } from '@heroui/react';
import { Check, ChevronLeft, ChevronRight, PencilLine } from 'lucide-react';
import { useRef } from 'react';
import { greetingAt } from './entrance';
import type { Go, Grades } from './portal';
import {
  CLASSES,
  clock,
  DAY_NAMES,
  lessonsOn,
  MARKS,
  TEACHER,
  TERM,
  TERMS,
  TODAY,
  type Lesson,
  type MarkId,
} from './sample-data';
import { SUBJECTS, subjectPhoto } from './subjects';
import { ClassPhoto, Face, Picker, Ring, toneOf, type Choice } from './ui';

export const CLASS_CHOICES: Choice[] = CLASSES.map((group) => ({
  id: group.id,
  label: group.label,
  detail: SUBJECTS[group.subject].name,
}));
export const TERM_CHOICES: Choice[] = TERMS.map((name) => ({ id: name, label: name }));
export const MARK_CHOICES: Choice[] = MARKS.map(({ id, name, max }) => ({
  id,
  label: name,
  detail: `vale ${max.toLocaleString('pt-BR')}`,
}));

const left = (from: number, to: number) => {
  const minutes = Math.max(1, Math.ceil(to - from));
  return minutes === 1 ? 'Falta 1 minuto' : `Faltam ${minutes} minutos`;
};

/** The lesson going on, or the next one: the window the teacher opens the site for. */
function LessonWindow({ now, go }: Readonly<{ now: number; go: Go }>) {
  const today = lessonsOn(TODAY.weekday);
  const current = today.find((lesson) => lesson.start <= now && now < lesson.end);
  const next = today.find((lesson) => lesson.start > now);
  const lesson = current ?? next ?? lessonsOn(TODAY.weekday + 1)[0]!;
  const after = lessonsOn(lesson.weekday).find((item) => item.start >= lesson.end);
  const { group } = lesson;
  return (
    <section className="tp-win tp-lesson" style={toneOf(group.subject)}>
      <img src={subjectPhoto(group.subject)} alt="" draggable={false} />
      <div className="tp-lesson__text">
        <p className="tp-lesson__when" data-live={Boolean(current)}>
          {current ? 'Agora' : next ? 'A seguir' : 'Amanhã'}
        </p>
        <h2>{group.label}</h2>
        <p className="tp-lesson__subject">{SUBJECTS[group.subject].name}</p>
        {current ? (
          <div className="tp-lesson__time">
            <span
              role="progressbar"
              aria-label="Andamento da aula"
              aria-valuenow={Math.round(((now - lesson.start) / (lesson.end - lesson.start)) * 100)}
              style={{ '--share': (now - lesson.start) / (lesson.end - lesson.start) } as object}
            />
            <p>
              <b>{clock(lesson.start)}</b>
              <em>{left(now, lesson.end)}</em>
              <b>{clock(lesson.end)}</b>
            </p>
          </div>
        ) : (
          <p className="tp-lesson__clock">
            {clock(lesson.start)} às {clock(lesson.end)}, {lesson.slot}ª aula
          </p>
        )}
        <div className="tp-lesson__actions">
          <Button className="tp-lesson__open" onPress={() => go(`turma/${group.id}`)}>
            Abrir a turma
          </Button>
          <Button
            variant="ghost"
            className="tp-lesson__grade"
            onPress={() => go(`notas/${group.id}`)}
          >
            Lançar notas
          </Button>
        </div>
      </div>
      {after ? (
        <p className="tp-lesson__after">
          Depois, {after.group.label} às {clock(after.start)}
        </p>
      ) : null}
    </section>
  );
}

function DayWindow({ now, go }: Readonly<{ now: number; go: Go }>) {
  const over = lessonsOn(TODAY.weekday).every((lesson) => lesson.end <= now);
  const weekday = over ? TODAY.weekday + 1 : TODAY.weekday;
  const lessons = lessonsOn(weekday);
  const state = (lesson: Lesson) =>
    over || now < lesson.start ? 'next' : now < lesson.end ? 'now' : 'done';
  return (
    <section className="tp-win tp-day">
      <header className="tp-win__head">
        <h2>{over ? 'Amanhã' : 'Seu dia'}</h2>
        <p>{lessons.length} aulas</p>
      </header>
      <ol>
        {lessons.map((lesson) => (
          <li key={lesson.id} data-state={state(lesson)}>
            <button type="button" onClick={() => go(`turma/${lesson.group.id}`)}>
              <time>{clock(lesson.start)}</time>
              <i style={toneOf(lesson.group.subject)}>
                {state(lesson) === 'done' ? <Check aria-label="Aula dada" /> : null}
              </i>
              <strong>{lesson.group.label}</strong>
              <span>{SUBJECTS[lesson.group.subject].name}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The first mark each class still has open, the fullest first: finishing beats starting. */
const pendingOf = (grades: Grades) =>
  CLASSES.flatMap((group) => {
    const students = grades[group.id]!;
    const typed = students.filter((student) => student.marks.avaliacao !== null).length;
    return typed < students.length ? [{ group, typed, count: students.length }] : [];
  }).sort((a, b) => b.typed / b.count - a.typed / a.count);

function PendingWindow({ grades, go }: Readonly<{ grades: Grades; go: Go }>) {
  const pending = pendingOf(grades);
  return (
    <section className="tp-win tp-pending">
      <header className="tp-win__head">
        <h2>Falta lançar</h2>
        <p>1ª avaliação</p>
      </header>
      {pending.length ? (
        <ul>
          {pending.map(({ group, typed, count }) => (
            <li key={group.id}>
              <button type="button" onClick={() => go(`notas/${group.id}`)}>
                <Ring value={typed} of={count}>
                  {count - typed}
                </Ring>
                <p>
                  <strong>{group.label}</strong>
                  <span>{SUBJECTS[group.subject].name}</span>
                </p>
                <small>
                  {typed} de {count}
                </small>
                <ChevronRight aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tp-pending__done">Tudo lançado. Nada espera por você.</p>
      )}
    </section>
  );
}

function TermWindow() {
  return (
    <section className="tp-win tp-term">
      <header className="tp-win__head">
        <h2>{TERM.name}</h2>
        <p>
          Semana {TERM.week} de {TERM.weeks}
        </p>
      </header>
      <p className="tp-term__days">
        <strong>{TERM.daysLeft}</strong> dias para fechar as notas
      </p>
      <div className="tp-term__weeks" aria-hidden="true">
        {Array.from({ length: TERM.weeks }, (_, week) => (
          <i
            key={week}
            data-state={week + 1 < TERM.week ? 'done' : week + 1 === TERM.week ? 'now' : 'next'}
          />
        ))}
      </div>
      <p className="tp-term__close">O lançamento fecha em {TERM.closes}.</p>
    </section>
  );
}

function CareWindow({ go }: Readonly<{ go: Go }>) {
  const care = CLASSES.flatMap((group) =>
    group.students
      .filter((student) => student.absences >= 5)
      .map((student) => ({ group, student, why: `${student.absences} faltas no mês` })),
  ).slice(0, 3);
  return (
    <section className="tp-win tp-care">
      <header className="tp-win__head">
        <h2>Vale uma conversa</h2>
      </header>
      <ul>
        {care.map(({ group, student, why }) => (
          <li key={student.id}>
            <button type="button" onClick={() => go(`aluno/${group.id}/${student.id}`)}>
              <Face name={student.name} tint={student.number} />
              <p>
                <strong>{student.name}</strong>
                <span>{why}</span>
              </p>
              <small>{group.label}</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Today({
  now,
  grades,
  go,
  pick,
  onPick,
}: Readonly<{
  now: number;
  grades: Grades;
  go: Go;
  pick: { group: string; term: string; mark: MarkId };
  onPick: (change: Partial<{ group: string; term: string; mark: MarkId }>) => void;
}>) {
  const shelf = useRef<HTMLDivElement>(null);
  const slide = (way: number) =>
    shelf.current?.scrollBy({ left: way * shelf.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="tp-today">
      <header className="tp-hello">
        <h1>
          {greetingAt(now)}, {TEACHER.first}
        </h1>
        <p>
          {DAY_NAMES[TODAY.weekday]},{' '}
          {TODAY.date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
        </p>
      </header>

      <div className="tp-search" role="group" aria-label="Lançar notas">
        <Picker
          label="Turma"
          value={pick.group}
          choices={CLASS_CHOICES}
          onChange={(group) => onPick({ group })}
        />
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
        <Button className="tp-search__go" onPress={() => go(`notas/${pick.group}`)}>
          <PencilLine size={18} aria-hidden="true" />
          Lançar notas
        </Button>
      </div>

      <LessonWindow now={now} go={go} />
      <DayWindow now={now} go={go} />
      <PendingWindow grades={grades} go={go} />
      <TermWindow />
      <CareWindow go={go} />

      <section className="tp-shelf">
        <header className="tp-win__head">
          <h2>Suas turmas</h2>
          <nav aria-label="Suas turmas">
            <button type="button" className="tp-more" onClick={() => go('turmas')}>
              Ver todas
            </button>
            <Button isIconOnly variant="ghost" aria-label="Anteriores" onPress={() => slide(-1)}>
              <ChevronLeft size={18} />
            </Button>
            <Button isIconOnly variant="ghost" aria-label="Próximas" onPress={() => slide(1)}>
              <ChevronRight size={18} />
            </Button>
          </nav>
        </header>
        <div className="tp-shelf__row" ref={shelf}>
          {CLASSES.map((group) => (
            <ClassCard key={group.id} group={group} grades={grades} go={go} />
          ))}
        </div>
      </section>
    </div>
  );
}

/** A class as a listing: its photo, its name and what is still open in it. */
export function ClassCard({
  group,
  grades,
  go,
}: Readonly<{ group: (typeof CLASSES)[number]; grades: Grades; go: Go }>) {
  const students = grades[group.id]!;
  const open = students.filter((student) => student.marks.avaliacao === null).length;
  return (
    <button
      type="button"
      className="tp-card"
      onClick={(event) => {
        // Only the photo pressed grows into the class's page.
        const photo = event.currentTarget.querySelector<HTMLElement>('.tp-photo');
        photo?.style.setProperty('view-transition-name', 'tp-photo');
        go(`turma/${group.id}`);
      }}
    >
      <ClassPhoto group={group} />
      {open ? (
        <span className="tp-card__tag">{open === 1 ? 'Falta 1 nota' : `Faltam ${open} notas`}</span>
      ) : null}
      <strong>{group.label}</strong>
      <span>{SUBJECTS[group.subject].name}</span>
      <small>
        {students.length} alunos, {group.shift === 'matutino' ? 'manhã' : 'tarde'}
      </small>
    </button>
  );
}
