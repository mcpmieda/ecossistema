import { Button, Modal } from '@heroui/react';
import { useEffect, useState } from 'react';
import type {
  ClassRecoveriesV1,
  RecoveryChangeV1,
  RecoveryMarkV1,
  RecoveryStudentV1,
} from '../../../shared/teachers/portal-v1';
import { MarkField } from '../grades';
import {
  firstWord,
  personName,
  pointsText,
  recoversIn,
  SCHOOL,
  shortDay,
  type SchoolClass,
} from '../school';
import { readRecoveries, REFUSALS, saveChange } from '../server';
import { subjectName } from '../subjects';
import { Face } from '../ui';
import { conflictLine } from './changes';
import { Saving } from './saving';
import type { Tell } from './use-grades';
import './recoveries.css';

const RESULTS: Readonly<
  Record<RecoveryStudentV1['result'], readonly [text: string, tone: string]>
> = {
  'to-come': ['Falta nota', 'waiting'],
  passed: ['Passou', 'passing'],
  failed: ['Não passou', 'below'],
  missed: ['N/C', 'below'],
  regiment: ['Regimento', 'below'],
};
const blankIn = ({ terms }: RecoveryStudentV1) =>
  terms.flatMap(({ recovery }, index) => (recovery === null ? [(index + 1) as 1 | 2 | 3] : []));

/** One recovery, saved as the teacher leaves it. */
function RecoveryField({
  student,
  term,
  mark,
  locked,
  onSave,
}: Readonly<{
  student: RecoveryStudentV1;
  term: 1 | 2 | 3;
  mark: RecoveryMarkV1;
  locked: boolean;
  onSave: (mark: RecoveryMarkV1) => void;
}>) {
  const [typed, setTyped] = useState<RecoveryMarkV1>();
  const shown = typed === undefined ? mark : typed;
  const { max, min } = SCHOOL.terms[term - 1]!;
  let level = 'none';
  if (shown !== null) level = shown === 'NC' || shown < min ? 'below' : 'passing';
  return (
    <label
      className="tr-field"
      data-mark-column={`rec${term}`}
      data-level={level}
      onBlur={() => {
        if (typed !== undefined && typed !== mark) onSave(typed);
        setTyped(undefined);
      }}
    >
      <MarkField
        student={student}
        mark={shown === 'NC' ? 'NF' : shown}
        absent="N/C"
        max={max}
        locked={locked}
        onMark={(_, value) => setTyped(value === 'NF' ? 'NC' : value)}
      />
    </label>
  );
}

/** Missing a recovery fails the year by itself: it is asked first. */
function MissedDialog({
  student,
  onMissed,
  onClose,
}: Readonly<{ student: RecoveryStudentV1; onMissed: () => void; onClose: () => void }>) {
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog className="ac">
          <Modal.Header>
            <Modal.Heading>{firstWord(student.name)} faltou à recuperação?</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <p>Fica N/C onde ainda não há nota. Um só N/C reprova no ano.</p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onPress={onClose}>
              Cancelar
            </Button>
            <Button
              onPress={() => {
                onMissed();
                onClose();
              }}
            >
              Marcar N/C
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/**
 * The final recoveries of a class: who takes them, in which trimesters, and how each year ends, all by
 * the calculation of the Centro. The recovery takes the place of its trimester's grade.
 */
export function Recoveries({
  group,
  phone,
  onTell,
}: Readonly<{ group: SchoolClass; phone: boolean; onTell: Tell }>) {
  /** Nothing while they are read; null when they could not be. */
  const [students, setStudents] = useState<ClassRecoveriesV1 | null>();
  const [sending, setSending] = useState(0);
  const [missed, setMissed] = useState<RecoveryStudentV1 | null>(null);
  useEffect(() => {
    let isGone = false;
    void readRecoveries(group.id).then((found) => isGone || setStudents(namesIn(found)));
    return () => {
      isGone = true;
    };
  }, [group.id]);
  const locked = !recoversIn(group);
  const { closesOn } = SCHOOL.recovery;

  const save = async (marks: readonly RecoveryChangeV1[]) => {
    const to = new Map(marks.map((mark) => [`${mark.student} ${mark.term}`, mark.to]));
    const before = students;
    // On the page at once; how the year ends comes with the answer.
    setStudents((now) =>
      now?.map((student) => ({
        ...student,
        terms: student.terms.map((term, index) => {
          const typed = to.get(`${student.id} ${index + 1}`);
          return typed === undefined ? term : { ...term, recovery: typed };
        }),
      })),
    );
    setSending((many) => many + 1);
    const answer = await saveChange({ operation: 'recoveries', id: group.id, marks }).catch(
      () => null,
    );
    setSending((many) => many - 1);
    if (answer?.state !== 'saved') {
      setStudents(before);
      return onTell(answer ? REFUSALS[answer.reason] : 'Sem internet: a nota não foi gravada.');
    }
    const { students: now, conflicts } = answer.recoveries!;
    setStudents(namesIn(now));
    for (const conflict of conflicts) {
      const student = now.find(({ id }) => id === conflict.student);
      if (student)
        onTell(
          conflictLine(conflict, {
            student: { name: personName(student.name) },
            part: { name: `Recuperação do ${conflict.part}º trimestre` },
            label: group.label,
          }),
        );
    }
  };

  return (
    <section className="ts-sheet ts-rec" aria-label={`Recuperação final do ${group.label}`}>
      <header>
        <h1>
          {group.label}
          <small>{subjectName(group.subject)}</small>
        </h1>
        <p>
          Recuperação final
          {closesOn && !locked ? <small>até {shortDay(closesOn)}</small> : null}
        </p>
        <Saving state={{ kind: sending ? 'saving' : 'saved', waiting: 0 }} />
      </header>
      {students?.length ? (
        <table className="ts-half">
          <thead>
            <tr>
              <th scope="col">Nº</th>
              <th scope="col">Aluno</th>
              {SCHOOL.terms.map(({ id, max }) => (
                <th key={id} scope="col">
                  {id}º tri<small>de {pointsText(max)}</small>
                </th>
              ))}
              {phone ? null : (
                <th scope="col">
                  Total<small>do ano</small>
                </th>
              )}
              <th scope="col">
                Depois<small>da recup.</small>
              </th>
              {phone ? null : <th scope="col">Resultado</th>}
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const [text, tone] = RESULTS[student.result];
              const result = <em data-tone={tone}>{text}</em>;
              return (
                <tr key={student.id} data-tone={tone}>
                  <td>{student.number}</td>
                  <th scope="row">
                    <span>
                      {phone ? null : <Face student={student} size="sm" />}
                      <span>{student.name}</span>
                      {locked || !blankIn(student).length ? (
                        phone && result
                      ) : (
                        <button type="button" onClick={() => setMissed(student)}>
                          Faltou
                        </button>
                      )}
                    </span>
                  </th>
                  {student.terms.map(({ grade, recovery }, index) => {
                    const term = (index + 1) as 1 | 2 | 3;
                    return (
                      <td key={term}>
                        <div>
                          <b data-level={recovery === undefined ? 'none' : 'below'}>
                            {pointsText(grade)}
                          </b>
                          {recovery === undefined ? null : (
                            <RecoveryField
                              student={student}
                              term={term}
                              mark={recovery}
                              locked={locked}
                              onSave={(to) =>
                                void save([{ student: student.id, term, from: recovery, to }])
                              }
                            />
                          )}
                        </div>
                      </td>
                    );
                  })}
                  {phone ? null : <td>{pointsText(student.total)}</td>}
                  <td>
                    <b data-level={tone === 'waiting' ? 'none' : tone}>
                      {student.after === null ? '–' : pointsText(student.after)}
                    </b>
                  </td>
                  {phone ? null : <td>{result}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
      {students === undefined ? (
        <p className="ts-rec__wait" role="status" aria-label="Lendo" />
      ) : null}
      {students === null ? <p>Sem internet. Abra a recuperação de novo daqui a pouco.</p> : null}
      {students?.length === 0 ? <p>Ninguém de recuperação nesta matéria.</p> : null}
      {missed ? (
        <MissedDialog
          student={missed}
          onMissed={() =>
            void save(
              blankIn(missed).map((term) => ({ student: missed.id, term, from: null, to: 'NC' })),
            )
          }
          onClose={() => setMissed(null)}
        />
      ) : null}
    </section>
  );
}
const namesIn = (students: ClassRecoveriesV1 | null) =>
  students && students.map((student) => ({ ...student, name: personName(student.name) }));
