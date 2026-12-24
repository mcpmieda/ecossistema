import { Modal, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { Check } from 'lucide-react';
import type {
  RegistrationsStudentV1,
  SchoolMarkV1,
} from '../../../../shared/gradebook-contracts/registrations/registrations-v1';
import { STUDENT_STATUS_LABELS_V1 } from '../../../../shared/gradebook-contracts/student-status-v1';
import { RetryV1 } from './retry-v1';

const MARKS_V1: readonly SchoolMarkV1[] = [1, 2];

/** "Não reprova" and Assistido: each student of the class with one, the other or, almost always,
 * none. A press marks at once; another takes the mark back. */
export function SchoolMarksV1({
  name,
  students,
  writing,
  onMark,
  onRetry,
  onClose,
}: Readonly<{
  name: string;
  students: readonly RegistrationsStudentV1[];
  writing: boolean;
  onMark: (studentId: number, mark: SchoolMarkV1 | null) => void;
  /** Asks again for the mark that could not be saved, when there is one. */
  onRetry: (() => void) | null;
  onClose: () => void;
}>) {
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="md" placement="center" scroll="inside">
        <Modal.Dialog className="registrations-school-marks">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>Não reprova e Assistido</Modal.Heading>
            <p className="text-sm text-muted">{name}</p>
          </Modal.Header>
          <Modal.Body>
            {onRetry ? <RetryV1 message="Não foi possível salvar." onRetry={onRetry} /> : null}
            <div className="registrations-sheet__head">
              <span>Aluno</span>
              {MARKS_V1.map((mark) => (
                <span key={mark} className="registrations-column">
                  {STUDENT_STATUS_LABELS_V1[mark]}
                </span>
              ))}
            </div>
            <ul className="registrations-rows">
              {students.map((student) => (
                <li
                  key={student.id}
                  className="registrations-row"
                  data-mark={student.mark ? 'yes' : undefined}
                >
                  <span className="registrations-row__student">
                    <span className="registrations-row__number">{student.number}</span>
                    <span className="registrations-row__name">{student.name}</span>
                  </span>
                  <ToggleButtonGroup
                    aria-label={student.name}
                    className="registrations-marks"
                    isDetached
                    isDisabled={writing}
                    selectionMode="single"
                    selectedKeys={student.mark ? [String(student.mark)] : []}
                    onSelectionChange={(keys) =>
                      onMark(student.id, MARKS_V1.find((mark) => keys.has(String(mark))) ?? null)
                    }
                  >
                    {MARKS_V1.map((mark) => (
                      <ToggleButton
                        key={mark}
                        id={String(mark)}
                        isIconOnly
                        size="sm"
                        variant="ghost"
                        aria-label={STUDENT_STATUS_LABELS_V1[mark]}
                      >
                        <Check strokeWidth={2.75} />
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                </li>
              ))}
            </ul>
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
