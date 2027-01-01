import { Button, Modal } from '@heroui/react';
import { History } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { TermIdV1 } from '../../../shared/teachers/panel-v1';
import type {
  ClassRecoveriesV1,
  FinalV1,
  RecoveryMarkV1,
  RecoveryStudentV1,
} from '../../../shared/teachers/portal-v1';
import { MarkField } from '../grades';
import { firstWord, pointsText, recoversIn, SCHOOL, shortDay, type SchoolClass } from '../school';
import { subjectName } from '../subjects';
import { Face } from '../ui';
import { recoveryPart } from './keeper';
import './recoveries.css';

/** How a year ended, in a word or two, and the colour of it. */
export const ENDS: Readonly<Record<FinalV1['result'], readonly [text: string, tone: string]>> = {
  direct: ['Passou', 'passing'],
  'to-come': ['Falta nota', 'waiting'],
  passed: ['Passou', 'passing'],
  failed: ['Não passou', 'below'],
  missed: ['N/C', 'below'],
  regiment: ['Regimento', 'below'],
};
const blankIn = ({ terms }: RecoveryStudentV1) =>
  terms.flatMap(({ recovery }, index) => (recovery === null ? [(index + 1) as TermIdV1] : []));

type Missed = Readonly<{ student: RecoveryStudentV1; terms: readonly TermIdV1[] }>;
/** Missing a recovery fails the year by itself: it is asked first. */
function MissedDialog({
  missed: { student, terms },
  onMissed,
  onClose,
}: Readonly<{ missed: Missed; onMissed: () => void; onClose: () => void }>) {
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog className="ac">
          <Modal.Header>
            <Modal.Heading>{firstWord(student.name)} faltou à recuperação?</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <p>
              Fica N/C no {terms.map((term) => `${term}º`).join(' e no ')} trimestre. Um só N/C
              reprova no ano.
            </p>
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

function RecoveryField({
  group,
  line,
  student,
  term,
  mark,
  locked,
  onSet,
  onMissed,
}: Readonly<{
  /** The class, by its id. */
  group: string;
  line: number;
  student: RecoveryStudentV1;
  term: TermIdV1;
  mark: RecoveryMarkV1;
  locked: boolean;
  onSet: (mark: RecoveryMarkV1) => void;
  onMissed: () => void;
}>) {
  /** As it was when the field was entered. */
  const start = useRef(mark);
  const { max, min } = SCHOOL.terms[term - 1]!;
  let level = 'none';
  if (mark !== null) level = mark === 'NC' || mark < min ? 'below' : 'passing';
  const part = recoveryPart(term);
  return (
    <label
      className="tr-field"
      data-mark-column={part}
      data-level={level}
      onFocus={() => (start.current = mark)}
    >
      <MarkField
        student={student}
        at={{ column: term, line }}
        place={{ group, part, student: student.id }}
        mark={mark === 'NC' ? 'NF' : mark}
        absent="N/C"
        max={max}
        locked={locked}
        onMark={(_, value) => {
          if (value !== 'NF') onSet(value);
          // What was typed over it is not a grade: the N/C is back, and it was already asked.
          else if (start.current === 'NC') onSet('NC');
          else onMissed();
        }}
      />
    </label>
  );
}

/**
 * The final recoveries of a class: who takes them, in which trimesters, and how each year ends, all by
 * the calculation of the Centro. The recovery takes the place of its trimester's grade. What is typed
 * goes to the school as every other grade does (`keeper`).
 */
export function Recoveries({
  group,
  students,
  phone,
  saving,
  onAsk,
  onAgain,
  onSet,
  onHistory,
}: Readonly<{
  group: SchoolClass;
  /** Nothing while they are read; null when they could not be. */
  students: ClassRecoveriesV1 | null | undefined;
  phone: boolean;
  saving: ReactNode;
  onAsk: () => void;
  /** Lets go of an answer that did not come, to ask again. */
  onAgain: () => void;
  onSet: (student: string, term: TermIdV1, mark: RecoveryMarkV1) => void;
  /** Who changed what in them. */
  onHistory: () => void;
}>) {
  const [missed, setMissed] = useState<Missed | null>(null);
  useEffect(() => {
    if (students === undefined) onAsk();
  }, [group.id, students === undefined]);
  useEffect(() => {
    if (students === null) onAgain();
  }, []);
  const locked = !recoversIn(group);
  const { closesOn } = SCHOOL.recovery;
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
        {saving}
        <Button
          size="sm"
          variant="secondary"
          isIconOnly={phone}
          aria-label="Histórico das recuperações"
          onPress={onHistory}
        >
          <History size={14} aria-hidden="true" />
          {phone ? null : 'Histórico'}
        </Button>
      </header>
      {students?.length ? (
        <table className="ts-grades">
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
            {students.map((student, line) => {
              const [text, tone] = ENDS[student.result];
              const result = <em data-tone={tone}>{text}</em>;
              const blank = blankIn(student);
              return (
                <tr key={student.id} data-student={student.id} data-tone={tone}>
                  <td>{student.number}</td>
                  <th scope="row">
                    <span>
                      {phone ? null : <Face student={student} size="sm" />}
                      <span>{student.name}</span>
                      {locked || !blank.length ? (
                        phone && result
                      ) : (
                        <button type="button" onClick={() => setMissed({ student, terms: blank })}>
                          Faltou
                        </button>
                      )}
                    </span>
                  </th>
                  {student.terms.map(({ grade, recovery }, index) => {
                    const term = (index + 1) as TermIdV1;
                    return (
                      <td key={term}>
                        <div>
                          <b data-level={recovery === undefined ? 'none' : 'below'}>
                            {pointsText(grade)}
                          </b>
                          {recovery === undefined ? null : (
                            <RecoveryField
                              group={group.id}
                              line={line}
                              student={student}
                              term={term}
                              mark={recovery}
                              locked={locked}
                              onSet={(mark) => onSet(student.id, term, mark)}
                              onMissed={() => setMissed({ student, terms: [term] })}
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
      {students === undefined ? <output className="ts-rec__wait" aria-label="Lendo" /> : null}
      {students === null ? (
        <div className="tl-empty">
          <p>Sem conexão: não deu para ler a recuperação.</p>
          <Button size="sm" variant="secondary" onPress={onAgain}>
            Tentar de novo
          </Button>
        </div>
      ) : null}
      {students?.length === 0 ? <p>Ninguém de recuperação nesta matéria.</p> : null}
      {missed ? (
        <MissedDialog
          missed={missed}
          onMissed={() => missed.terms.forEach((term) => onSet(missed.student.id, term, 'NC'))}
          onClose={() => setMissed(null)}
        />
      ) : null}
    </section>
  );
}
