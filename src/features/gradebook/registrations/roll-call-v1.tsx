import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertDialog, Button, Skeleton, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import type { RegistrationsResponseV1 } from '../../../../shared/gradebook-contracts/registrations/registrations-v1';
import { RecordPrintV1 } from '../shared/record-print-v1';
import { requestRegistrationsV1 } from './registrations-client-v1';
import { RetryV1 } from './retry-v1';

export type RollV1 = Extract<RegistrationsResponseV1, { operation: 'roll' }>;
type PreviewV1 = Extract<RegistrationsResponseV1, { operation: 'reorganize-preview' }>;

/** The class on paper: the number and the name of who is in the classroom. */
export function RollPaperV1({
  name,
  roll,
  onDone,
}: Readonly<{ name: string; roll: RollV1; onDone: () => void }>) {
  return (
    <RecordPrintV1 kind="roll" onDone={onDone}>
      <article className="roll-paper">
        <header>
          <h2>{name}</h2>
          <p>{roll.year}</p>
        </header>
        <table>
          <thead>
            <tr>
              <th scope="col">Nº</th>
              <th scope="col">Nome</th>
            </tr>
          </thead>
          <tbody>
            {roll.students.map((student) => (
              <tr key={student.number}>
                <td>{student.number}</td>
                <td>{student.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </RecordPrintV1>
  );
}

/** Who changes number, class by class. */
function ChangesV1({ classes }: Readonly<Pick<PreviewV1, 'classes'>>) {
  if (!classes.length) return <p>A chamada já está em ordem.</p>;
  return classes.map(({ id, name, changes }) => (
    <section key={id} aria-label={name}>
      <h3>{name}</h3>
      <ul>
        {changes.map((change) => (
          <li key={change.from}>
            <span>{change.name}</span>
            <span>{`de ${change.from} para ${change.to}`}</span>
          </li>
        ))}
      </ul>
    </section>
  ));
}

/** "Reorganizar chamada": the class, or every class, in alphabetical order again. It shows who
 * changes number first, and does only what it showed. */
export function ReorganizeRollV1({
  year,
  classId,
  onClose,
  onDone,
  onAuthorizationLost,
}: Readonly<{
  year: number;
  classId: number;
  onClose: () => void;
  /** Done, in the class or in every one (null). */
  onDone: (classId: number | null) => void;
  onAuthorizationLost: () => void;
}>) {
  const [scope, setScope] = useState<number | null>(classId);
  const [preview, setPreview] = useState<PreviewV1 | null>(null);
  const [failed, setFailed] = useState(false);
  /** Why what was asked for was not done. */
  const [notice, setNotice] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  // The newest reading wins: the choice may change while one is on its way.
  const sequence = useRef(0);
  const read = useCallback(
    async (said: string | null = null) => {
      const ticket = ++sequence.current;
      setPreview(null);
      setFailed(false);
      setNotice(said);
      const response = await requestRegistrationsV1({
        contractVersion: 1,
        operation: 'reorganize-preview',
        year,
        classId: scope,
      });
      if (ticket !== sequence.current) return;
      if (response.state === 'not-authorized') onAuthorizationLost();
      if (response.state === 'ready' && response.operation === 'reorganize-preview')
        setPreview(response);
      else setFailed(true);
    },
    [year, scope, onAuthorizationLost],
  );
  useEffect(() => {
    void read();
    return () => {
      sequence.current += 1;
    };
  }, [read]);
  const confirm = async (digest: string) => {
    setWriting(true);
    setNotice(null);
    const response = await requestRegistrationsV1({
      contractVersion: 1,
      operation: 'reorganize',
      year,
      classId: scope,
      digest,
    });
    setWriting(false);
    if (response.state === 'ready') onDone(scope);
    else if (response.state === 'not-authorized') onAuthorizationLost();
    else if (response.state === 'conflict') await read('A chamada mudou. Confira de novo.');
    else setNotice('Não foi possível reorganizar.');
  };
  return (
    <AlertDialog.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>Reorganizar chamada</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="grid gap-3">
            <ToggleButtonGroup
              fullWidth
              aria-label="Turmas da chamada"
              size="sm"
              selectionMode="single"
              disallowEmptySelection
              isDisabled={writing}
              selectedKeys={[scope === null ? 'all' : 'one']}
              onSelectionChange={(keys) => setScope([...keys][0] === 'all' ? null : classId)}
            >
              <ToggleButton id="one">Esta turma</ToggleButton>
              <ToggleButton id="all">Todas as turmas</ToggleButton>
            </ToggleButtonGroup>
            <div className="registrations-changes">
              {notice ? (
                <p role="alert" className="text-danger">
                  {notice}
                </p>
              ) : null}
              {failed ? (
                <RetryV1 message="Não foi possível carregar." onRetry={() => void read()} />
              ) : null}
              {preview ? <ChangesV1 classes={preview.classes} /> : null}
              {preview || failed ? null : <Skeleton className="flex-1 rounded-xl" />}
            </div>
            <p>O que já foi impresso fica com o número antigo.</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="secondary" isDisabled={writing} onPress={onClose}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              isPending={writing}
              isDisabled={!preview?.classes.length}
              onPress={() => preview && void confirm(preview.digest)}
            >
              Reorganizar
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
