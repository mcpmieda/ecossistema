import { Surface } from '@heroui/react';
import { useEffect, useState, type ReactNode } from 'react';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import { GradesPhone } from '../grades';
import {
  takesGrades,
  type ClassTerm,
  type Part,
  type SchoolClass,
  type Student,
  type Term,
} from '../school';
import { subjectName } from '../subjects';
import { ClosedTerm } from '../ui';
import type { Shown } from './assistant';
import { ClassRing, MarkBars, TermBars } from './charts';
import { Classroom } from './classroom';
import { bringInSight } from './moves';
import { go } from './pages';
import { ClassPanel, type SetMark } from './panels';
import { PaperView } from './papers/paper-view';
import type { Place } from './papers/where';
import type { Seating } from './seating';
import { Sheet } from './sheet';
import type { Lens } from './standing';
import { steady } from './steady';
import { YearSheet } from './year-sheet';

/*
 * The two pages of a class: its room and its grades, each with the panel at the side.
 */
const LENSES: { id: Lens; label: string; short?: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'ajuda', label: 'Precisam de ajuda', short: 'Ajuda' },
  { id: 'falta', label: 'Falta nota' },
  { id: 'regua', label: 'Régua' },
];

/** What the room is seen by. What is still to be typed is of a trimester. */
const Lenses = steady(function Lenses({
  phone,
  isYear,
  value,
  onChange,
}: Readonly<{ phone: boolean; isYear: boolean; value: Lens; onChange: (lens: Lens) => void }>) {
  return (
    <DeskChoiceV1
      label="Ver na sala"
      strong
      items={LENSES.filter(({ id }) => id !== 'falta' || !isYear).map(
        ({ id, label, short = label }) => ({ id, label: phone ? short : label }),
      )}
      value={value}
      onChange={onChange}
    />
  );
});

/** Beside the sheet while no student is open: the class in numbers and the keys that help. */
const SheetPanel = steady(function SheetPanel({
  students,
  term,
  types,
  onMark,
  onTerm,
}: Readonly<{
  students: Student[];
  term: ClassTerm;
  /** Grades are typed in it. */
  types: boolean;
  onMark: (part: string) => void;
  /** Opens a trimester of the year. */
  onTerm: (term: Term) => void;
}>) {
  return (
    <aside className="desk-panel ts-panel" aria-label="A turma em números">
      <h2>A turma no {term.year ? 'ano' : 'trimestre'}</h2>
      <ClassRing students={students} term={term} />
      <h2>Por {term.year ? 'trimestre' : 'avaliação'}</h2>
      {term.year ? (
        <TermBars students={students} terms={term.year.terms} onTerm={onTerm} />
      ) : (
        <MarkBars students={students} term={term} onMark={onMark} />
      )}
      {types ? (
        <ul aria-label="Para digitar rápido">
          <li>
            <kbd>75</kbd> vira 7,5 sozinho
          </li>
          <li>
            <kbd>Enter</kbd> vai para o próximo aluno
          </li>
          <li>
            <kbd>N</kbd> marca “Não fez”
          </li>
        </ul>
      ) : null}
    </aside>
  );
});

type ClassPageProps = Readonly<{
  group: SchoolClass;
  students: Student[];
  term: ClassTerm;
  phone: boolean;
  /** The assessment the teacher is at; none while the trimester has none. */
  part: Part | undefined;
  onMark: (part: string) => void;
  studentId: string | null;
  onStudent: (id: string | null) => void;
  /** Who sits where, as the teacher arranged it. */
  seating: Seating;
  /** The open student's marks, if one is. */
  studentPanel: ReactNode;
}>;

const NOWHERE = new Map<string, Place>();
/** The class in its room, with how it is, or the open student, at the side. */
export function ClassroomPage({
  group,
  students,
  term,
  phone,
  part,
  onMark,
  studentId,
  onStudent,
  studentPanel,
  seating,
  when,
  lens,
  lensNow,
  onLens,
  sought,
  onFound,
  shown,
  review,
}: ClassPageProps &
  Readonly<{
    when: { text: string; now: boolean };
    lens: Lens;
    /** What the room is seen by at this moment: nothing is lit while the camera flies. */
    lensNow: Lens;
    onLens: (lens: Lens) => void;
    /** Who the room was opened to show, until the next touch. */
    sought: string | null;
    onFound: () => void;
    shown: Shown | null;
    /** The grades that wait, one by one, in place of how the class is. */
    review: ReactNode;
  }>) {
  /** Whose name the mouse is over in the panel. */
  const [pointed, setPointed] = useState<string | null>(null);
  useEffect(() => {
    if (!sought) return;
    bringInSight(`.tr-students [data-student="${sought}"]`);
    document.addEventListener('click', onFound, { capture: true, once: true });
    return () => document.removeEventListener('click', onFound, { capture: true });
  }, [sought]);
  /** Of the paper whose grades wait: it is beside them, and not the room. */
  const pictures = (review && shown?.pictures) || [];
  let side = studentPanel;
  if (term.state === 'ahead')
    side = (
      <Surface className="tr-closed">
        <ClosedTerm term={term} />
      </Surface>
    );
  else if (review && (phone || !side)) side = review;
  else if (phone || !side)
    side = (
      <ClassPanel
        group={group}
        students={students}
        term={term}
        part={part}
        onMark={onMark}
        lens={lens}
        onLens={(next) => {
          onLens(next);
          if (phone) scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onPoint={setPointed}
        onStudent={(id) => {
          setPointed(null);
          onStudent(id);
        }}
        onSheet={() => go('notas')}
      />
    );
  return (
    <section className="tr-hero desk">
      <div className="tr-scene">
        <header>
          <h1 key={group.id} className="tr-letters">
            {group.label}
          </h1>
          <div className="tr-about">
            <strong>{subjectName(group.subject)}</strong>
            <p data-now={when.now}>{when.text}</p>
            {group.room ? <p>Sala {group.room}</p> : null}
          </div>
          {term.state !== 'ahead' && !pictures.length ? (
            <div className="tr-lenses" data-off={shown !== null}>
              <Lenses
                phone={phone}
                isYear={term.year !== undefined}
                value={lens}
                onChange={onLens}
              />
            </div>
          ) : null}
        </header>
        {pictures.length ? (
          <PaperView
            pictures={pictures}
            places={shown?.places ?? NOWHERE}
            asked={shown?.doubts[0]?.place}
          />
        ) : (
          <Classroom
            key={String(phone)}
            group={group}
            students={students}
            seating={seating}
            term={term}
            lens={lensNow}
            part={part}
            chosen={studentId}
            pointed={pointed ?? sought}
            onStudent={onStudent}
            phone={phone}
            shown={shown}
          />
        )}
      </div>
      <div className="tr-side dark" data-student={studentPanel ? studentId : undefined}>
        {side}
      </div>
    </section>
  );
}

/** The class's grades: the sheet or, on a phone, also one student at a time. */
export function GradesPage({
  group,
  students,
  term,
  phone,
  part,
  onMark,
  studentId,
  onStudent,
  studentPanel,
  oneByOne,
  onOneByOne,
  onSetMark,
  onVersions,
  onHistory,
  onUndo,
  onPart,
  gone,
  onSettle,
  onTerm,
  saving,
  shown,
}: ClassPageProps &
  Readonly<{
    shown: Shown | null;
    gone: Student[];
    onSettle?: (student: string) => void;
    /** The assessment typed one student at a time, on a phone. */
    oneByOne: Part | undefined;
    onOneByOne: (part: string | null) => void;
    onSetMark: SetMark;
    /** What a grade was before and, of the class, all that changed, and who did it. */
    onVersions: (student: Student, part: Part) => void;
    onHistory: () => void;
    onUndo?: () => void;
    /** Opens what is the teacher's to change in a column or, without one, a new activity. */
    onPart: (part?: Part) => void;
    /** From the year, one of its trimesters, on a student or on whoever was open. */
    onTerm: (term: Term, student?: string) => void;
    saving: ReactNode;
  }>) {
  if (oneByOne)
    return (
      <GradesPhone
        key={`${group.id}-${oneByOne.id}`}
        group={group.id}
        students={students}
        term={term}
        part={oneByOne}
        saving={saving}
        onPart={onOneByOne}
        onMark={(student, value) => onSetMark(student, oneByOne.id, value)}
        onVersions={onVersions}
        onBack={() => onOneByOne(null)}
      />
    );
  if (term.state === 'ahead')
    return (
      <div className="ts">
        <section className="ts-sheet ts-closed">
          <ClosedTerm term={term} />
        </section>
      </div>
    );
  /** The column of an assessment, from its bars. */
  const goTo = (id: string) => {
    onMark(id);
    const fields = document.querySelectorAll<HTMLInputElement>(
      `.ts-sheet [data-mark-column="${id}"] .tp-field`,
    );
    ([...fields].find(({ value }) => !value) ?? fields[0])?.focus();
  };
  return (
    <div className="ts">
      {term.year ? (
        <YearSheet
          key={group.id}
          group={group}
          students={students}
          term={term}
          year={term.year}
          phone={phone}
          shown={shown}
          onStudent={onStudent}
          onTerm={onTerm}
        />
      ) : (
        <Sheet
          key={group.id}
          group={group}
          students={students}
          term={term}
          phone={phone}
          onSetMark={onSetMark}
          onStudent={onStudent}
          onMark={onMark}
          onUndo={onUndo}
          onHistory={onHistory}
          onPart={onPart}
          gone={gone}
          onSettle={onSettle}
          saving={saving}
          onOneByOne={() => onOneByOne(part!.id)}
          shown={shown}
        />
      )}
      {phone ? null : (
        <div className="tr-side dark" data-student={studentPanel ? studentId : undefined}>
          {studentPanel ?? (
            <SheetPanel
              students={students}
              term={term}
              types={takesGrades(term, group)}
              onMark={goTo}
              onTerm={onTerm}
            />
          )}
        </div>
      )}
    </div>
  );
}
