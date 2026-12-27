import { Button, Drawer, Modal } from '@heroui/react';
import type { Go } from './portal';
import {
  decimal,
  going,
  MARKS,
  total,
  type SchoolClass,
  type Student,
  type Term,
} from './sample-data';
import { SUBJECTS } from './subjects';
import { Face } from './ui';

function About({
  group,
  student,
  term,
}: Readonly<{ group: SchoolClass; student: Student; term: Term }>) {
  const sum = total(student.marks);
  const share = going(student.marks);
  return (
    <>
      <div className="tp-about">
        <p>
          <strong>{share === null ? '–' : `${Math.round(share)}%`}</strong>
          <span>aproveitamento</span>
        </p>
        <p>
          <strong>{sum === null ? '–' : decimal(sum)}</strong>
          <span>de {term.max}</span>
        </p>
        <p>
          <strong>{student.absences}</strong>
          <span>{student.absences === 1 ? 'falta' : 'faltas'}</span>
        </p>
      </div>
      <h3>
        {term.name}, {SUBJECTS[group.subject].name}
      </h3>
      <ul className="tp-about__marks">
        {MARKS.map(({ id, name, max }) => {
          const mark = student.marks[id];
          return (
            <li key={id}>
              <span>{name}</span>
              <i style={{ '--share': typeof mark === 'number' ? mark / max : 0 } as object} />
              <b data-empty={mark === null}>
                {mark === null
                  ? 'Sem nota'
                  : mark === 'NF'
                    ? 'Não fez'
                    : mark.toLocaleString('pt-BR')}
              </b>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** A student over the page: a window on the notebook, a sheet from the bottom on the phone. */
export function StudentWindow({
  phone,
  term,
  shown,
  onClose,
  go,
}: Readonly<{
  phone: boolean;
  term: Term;
  shown: { group: SchoolClass; student: Student } | null;
  onClose: () => void;
  go: Go;
}>) {
  const Window = phone ? Drawer : Modal;
  const head = shown ? (
    <>
      <Face name={shown.student.name} tint={shown.student.number} size="lg" />
      <div>
        <Window.Heading>{shown.student.name}</Window.Heading>
        <p>
          {shown.group.label}, número {shown.student.number}
        </p>
      </div>
    </>
  ) : null;
  const action = shown ? (
    <Button
      size="lg"
      fullWidth
      onPress={() => {
        onClose();
        go(`notas/${shown.group.id}`);
      }}
    >
      Lançar notas da turma
    </Button>
  ) : null;
  return phone ? (
    <Drawer.Backdrop isOpen={shown !== null} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Content placement="bottom">
        <Drawer.Dialog className="tp-student">
          <Drawer.Handle />
          <Drawer.CloseTrigger aria-label="Fechar" />
          <Drawer.Header>{head}</Drawer.Header>
          <Drawer.Body>{shown ? <About {...shown} term={term} /> : null}</Drawer.Body>
          <Drawer.Footer>{action}</Drawer.Footer>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  ) : (
    <Modal.Backdrop isOpen={shown !== null} onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="md" placement="center">
        <Modal.Dialog className="tp-student">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>{head}</Modal.Header>
          <Modal.Body>{shown ? <About {...shown} term={term} /> : null}</Modal.Body>
          <Modal.Footer>{action}</Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
