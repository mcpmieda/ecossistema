import { useState, type ReactNode } from 'react';
import { Button, SearchField } from '@heroui/react';
import {
  isWorse,
  type ClassDetail,
  type ClassRow,
  type Condition,
  type PersonRef,
  type Reader,
} from '../../../shared/library/library';
import { LinkedStudentPhotoAvatarV1 } from '../student-photos/linked-student-photo-avatar-v1';
import { api, errorText, LibraryError, useLoad, useSearch } from './api';
import { uploadPhoto } from './files';
import { PhotoPick } from './title-form';
import {
  AwayChip,
  canAutoFocus,
  Choice,
  ConditionPicker,
  Field,
  Problem,
  todayIso,
  useConfirm,
  useLibrary,
  Warning,
} from './ui';

/** A student of a class list: number, photo and name. */
export function ClassStudent({
  year,
  student,
}: Readonly<{ year: number; student: ClassDetail['students'][number] }>) {
  return (
    <span className="lib-person">
      <span className="lib-person__number">{student.number}</span>
      <LinkedStudentPhotoAvatarV1
        decorative
        size="sm"
        loading="lazy"
        studentUid={student.person.id}
        subject={{ source: 'gradebook', academicYear: year, studentIds: [student.studentId] }}
      />
      <span className="lib-person__name">{student.name}</span>
    </span>
  );
}

/**
 * The classes, the one chosen and its students. A class of the year before leaves the list with its
 * last textbook, and is then no longer the one chosen.
 */
export function useClassChoice() {
  const { version } = useLibrary();
  const [chosen, setChosen] = useState<string | null>(null);
  const classes = useLoad<ClassRow[]>('classes', version);
  const gone = classes.data?.every((item) => String(item.id) !== chosen);
  const classId = gone ? null : chosen;
  const detail = useLoad<ClassDetail>(classId ? 'classes/' + classId : null, version, true);
  return { classes, classId, setClassId: setChosen, detail };
}

/** A student picked from a class list, as quick as a tap. */
function ClassPicker({ onPick }: Readonly<{ onPick: (reader: Reader) => void }>) {
  const {
    classes,
    classId,
    setClassId,
    detail: { data, held },
  } = useClassChoice();
  return (
    <div className="grid gap-1">
      <Choice
        label="Ou escolha pela turma"
        items={classes.data ?? []}
        value={classId}
        onChange={setClassId}
      />
      {data && (
        <ul
          className="lib-rows lib-rows--scroll lib-held"
          data-held={held || undefined}
          inert={held}
        >
          {data.students.map((student) => (
            <li key={student.person.id}>
              <button type="button" className="lib-row" onClick={() => onPick(student)}>
                <ClassStudent year={data.year} student={student} />
                <AwayChip reader={student} className="ml-auto" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Finds a student of any year or a teacher by name, or a student by class. */
export function PersonSearch({
  onPick,
  teachers = true,
}: Readonly<{ onPick: (reader: Reader) => void; teachers?: boolean }>) {
  const [text, setText] = useState('');
  const search = useSearch<Reader[]>(
    text.trim().length < 2 ? null : 'people?q=' + encodeURIComponent(text.trim()),
  );
  const found = (search.data ?? []).filter(
    (reader) => teachers || reader.person.type === 'student',
  );
  return (
    <div className="grid gap-1">
      <SearchField
        aria-label="Nome do leitor"
        value={text}
        onChange={setText}
        autoFocus={canAutoFocus()}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input
            placeholder={teachers ? 'Nome do aluno ou professor' : 'Nome do aluno'}
          />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      {found.length > 0 && (
        <ul className="lib-rows">
          {found.map((reader) => (
            <li key={reader.person.type + reader.person.id}>
              <button type="button" className="lib-row" onClick={() => onPick(reader)}>
                <span className="font-medium">{reader.name}</span>
                <span className="text-muted">{reader.group}</span>
                <AwayChip reader={reader} className="ml-auto" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!text.trim() && <ClassPicker onPick={onPick} />}
    </div>
  );
}

/**
 * Lends (literary: a return date) or delivers (textbook) copies to a person. A copy still with
 * someone else asks first, with that person's name in large letters.
 */
export function useLend() {
  const { changed } = useLibrary();
  const [dialog, confirm] = useConfirm();
  const lend = async (input: {
    person: PersonRef;
    copyIds: number[];
    dueOn?: string | null;
    note?: string;
    condition?: Condition | null;
  }): Promise<boolean> => {
    try {
      await api('lend', { body: input });
    } catch (error) {
      const holders =
        error instanceof LibraryError
          ? (error.extra.holders as { code: string; name: string }[] | undefined)
          : undefined;
      if (!holders) throw error;
      const yes = await confirm(
        'Este livro ainda está com outra pessoa',
        <div className="grid gap-1">
          {holders.map((holder) => (
            <p key={holder.code} className="lib-big">
              {holder.code}: <strong>{holder.name}</strong>
            </p>
          ))}
          <p>Marcar como devolvido e entregar para o novo leitor?</p>
        </div>,
        'Sim, trocar',
      );
      if (!yes) return false;
      await api('lend', { body: { ...input, replace: true } });
    }
    changed();
    return true;
  };
  return { lend, dialog };
}

export function LendBox({
  copyIds,
  literary,
  stateless = false,
  onDone,
  person,
}: Readonly<{
  copyIds: number[];
  literary: boolean;
  /** A copy has no state yet: it is asked now (optional). */
  stateless?: boolean;
  onDone: () => void;
  /** Already chosen (the reader's own page). */
  person?: Reader;
}>) {
  const [reader, setReader] = useState<Reader | null>(person ?? null);
  const [dueOn, setDueOn] = useState('');
  const [note, setNote] = useState('');
  const [condition, setCondition] = useState<Condition | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { lend, dialog } = useLend();
  const send = async () => {
    if (!reader) return;
    setProblem(null);
    setBusy(true);
    try {
      if (
        await lend({
          person: reader.person,
          copyIds,
          dueOn: literary ? dueOn : null,
          note: note || undefined,
          condition,
        })
      )
        onDone();
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="lib-box">
      {reader ? (
        <p className="lib-big">
          Para <strong>{reader.name}</strong>{' '}
          {reader.group && <span className="text-muted">({reader.group})</span>}
          {!person && (
            <Button size="sm" variant="ghost" onPress={() => setReader(null)}>
              trocar
            </Button>
          )}
        </p>
      ) : (
        <PersonSearch onPick={setReader} teachers={literary} />
      )}
      {reader?.left && <Warning>Este leitor saiu da escola.</Warning>}
      {reader?.withoutClassIn && (
        <Warning>Este leitor está sem turma em {reader.withoutClassIn}.</Warning>
      )}
      {stateless && (
        <>
          <span className="lib-label">Estado do livro</span>
          <ConditionPicker value={condition} onChange={setCondition} label="Estado do livro" />
        </>
      )}
      {literary && (
        <div className="lib-form__row">
          <Field
            label="Devolver até"
            type="date"
            value={dueOn}
            onChange={setDueOn}
            className="lib-form__date"
          />
          <Field label="Anotação (opcional)" value={note} onChange={setNote} className="flex-1" />
        </div>
      )}
      <Problem message={problem} />
      <Button
        variant="primary"
        isDisabled={!reader || (literary && !dueOn) || (literary && dueOn < todayIso())}
        isPending={busy}
        onPress={() => void send()}
      >
        {literary ? 'Emprestar' : 'Entregar'}
      </Button>
      {dialog}
    </div>
  );
}

/** Ends loans: state (optional), the sentence when it came back worse, a photo if wanted. */
export function ReturnBox({
  loanIds,
  before,
  titleId,
  onDone,
  onCancel,
  children,
}: Readonly<{
  loanIds: number[];
  /** The state the copy had (chosen at first); null for several copies at once. */
  before: Condition | null;
  titleId: number | null;
  /** With how many books came back: a loan that had already ended does not count. */
  onDone: (returned: number) => void;
  onCancel?: () => void;
  children?: ReactNode;
}>) {
  const { changed } = useLibrary();
  const [condition, setCondition] = useState<Condition | null>(before);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(false);
  /** The return is saved but its photo is not: only the photo is sent again. */
  const [photoLoan, setPhotoLoan] = useState<number | null>(null);
  const worse = isWorse(before, condition) || asked;
  const finish = (returned: number) => {
    changed();
    onDone(returned);
  };
  const sendPhoto = async (loanId: number) => {
    try {
      await uploadPhoto(photo!, titleId!, { loanId });
      finish(1);
    } catch (error) {
      setPhotoLoan(loanId);
      setProblem('Devolução feita. A foto não foi enviada: ' + errorText(error));
    }
  };
  const send = async () => {
    setProblem(null);
    setBusy(true);
    try {
      if (photoLoan !== null) return await sendPhoto(photoLoan);
      const { loanIds: ended } = await api<{ loanIds: number[] }>('return', {
        body: { loanIds, condition, note: note || undefined },
      });
      if (photo && titleId && ended[0]) await sendPhoto(ended[0]);
      else finish(ended.length);
    } catch (error) {
      // The server knows each copy's state; it asks for the sentence when one came back worse.
      if (error instanceof LibraryError && error.extra.needsNote) setAsked(true);
      setProblem(errorText(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="lib-box">
      {children}
      <span className="lib-label">Estado em que voltou</span>
      <ConditionPicker value={condition} onChange={setCondition} label="Estado em que voltou" />
      {(worse || note) && (
        <Field label="O que aconteceu? (curto)" value={note} onChange={setNote} autoFocus={worse} />
      )}
      {condition === 'ruim' && titleId && <Warning>Livro RUIM: tire uma foto.</Warning>}
      {titleId && (
        <div className="flex items-center gap-2">
          <PhotoPick onPick={setPhoto} />
          {photo && <span className="text-sm text-success">Foto pronta</span>}
        </div>
      )}
      <Problem message={problem} />
      <div className="flex flex-wrap gap-1">
        <Button
          variant="primary"
          isDisabled={worse && !note.trim()}
          isPending={busy}
          onPress={() => void send()}
        >
          {photoLoan === null ? 'Confirmar devolução' : 'Enviar a foto de novo'}
        </Button>
        {photoLoan === null && onCancel && (
          <Button variant="ghost" onPress={onCancel}>
            Cancelar
          </Button>
        )}
        {photoLoan !== null && (
          <Button variant="ghost" onPress={() => finish(1)}>
            Seguir sem a foto
          </Button>
        )}
      </div>
    </div>
  );
}
