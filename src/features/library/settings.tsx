import './office.css';
import { useState, type ReactNode } from 'react';
import { Button } from '@heroui/react';
import { GraduationCap, MapPin, Pencil, Plus, Shapes, Trash2, type LucideIcon } from 'lucide-react';
import { gradeName, type Named } from '../../../shared/library/library';
import { DeskCardV1, DeskEmptyV1, DeskLinesSkeletonV1 } from '../../shared/ui/desk-v1';
import { api } from './api';
import { Section } from './find';
import { Choice, Field, NO_LISTS, Problem, useAction, useConfirm, useLibrary } from './ui';

/** `path`: the whole name of a place, which tells two shelves of the same name apart. */
type Entry = { id: number; name: string; code?: string; depth?: number; path?: string };

/** One of the supporting lists: its entries, and the form of the one being added or edited. */
function ListCard<T extends Entry>({
  icon,
  title,
  add,
  path,
  items,
  form,
  onStart,
  editable = true,
}: Readonly<{
  icon: LucideIcon;
  title: string;
  /** The button that adds one: "Nova", "Novo". */
  add: string;
  /** Where the list lives in the API. */
  path: string;
  items: readonly T[];
  /** The fields, and what they send; null while they are not complete. */
  form: { fields: ReactNode; body: Record<string, unknown> | null };
  onStart: (item: T | null) => void;
  editable?: boolean;
}>) {
  const { listsChanged } = useLibrary();
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  const start = (item: T | 'new') => {
    action.refuse(null);
    onStart(item === 'new' ? null : item);
    setEditing(item);
  };
  const send = (work: () => Promise<unknown>) =>
    action.run(async () => {
      await work();
      listsChanged();
    });
  const save = async () => {
    const saved = await send(() =>
      editing === 'new' || !editing
        ? api(`lists/${path}`, { body: form.body })
        : api(`lists/${path}/${editing.id}`, { method: 'PUT', body: form.body }),
    );
    if (saved) setEditing(null);
  };
  const entry = (
    <form
      className="lib-entry-form"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      {form.fields}
      <div className="desk-actions">
        <Button
          type="submit"
          size="sm"
          variant="primary"
          isDisabled={!form.body}
          isPending={action.busy}
        >
          Salvar
        </Button>
        <Button size="sm" variant="ghost" onPress={() => setEditing(null)}>
          Cancelar
        </Button>
      </div>
      <Problem message={action.problem} />
    </form>
  );
  return (
    <DeskCardV1
      icon={icon}
      title={title}
      count={items.length}
      actions={
        <Button size="sm" variant="secondary" onPress={() => start('new')}>
          <Plus className="size-4" /> {add}
        </Button>
      }
    >
      {editing === 'new' && entry}
      {!editing && <Problem message={action.problem} />}
      {items.length === 0 ? (
        <DeskEmptyV1 icon={icon}>Nada cadastrado.</DeskEmptyV1>
      ) : (
        <ul className="lib-entries">
          {items.map((item) =>
            editing !== 'new' && editing?.id === item.id ? (
              // In its own place: on a phone the top of the list may be off the screen.
              <li key={item.id}>{entry}</li>
            ) : (
              <li key={item.id}>
                <span style={{ paddingInlineStart: `${(item.depth ?? 0) * 0.9}rem` }}>
                  {item.name}
                </span>
                {item.code && <span className="lib-code">{item.code}</span>}
                {editable && (
                  <Button
                    isIconOnly
                    size="sm"
                    variant="ghost"
                    aria-label={`Editar ${item.path ?? item.name}`}
                    onPress={() => start(item)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                )}
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  aria-label={`Apagar ${item.path ?? item.name}`}
                  onPress={async () => {
                    if (await confirm(`Apagar ${item.path ?? item.name}?`, undefined, 'Excluir'))
                      await send(() => api(`lists/${path}/${item.id}`, { method: 'DELETE' }));
                  }}
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ),
          )}
        </ul>
      )}
      {dialog}
    </DeskCardV1>
  );
}

function SubjectsCard() {
  const { lists } = useLibrary();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  return (
    <ListCard
      icon={Shapes}
      title="Matérias"
      add="Nova"
      path="subjects"
      items={lists.subjects}
      onStart={(item) => {
        setName(item?.name ?? '');
        setCode(item?.code ?? '');
      }}
      form={{
        body: name.trim() && code.trim() ? { name, code } : null,
        fields: (
          <>
            <Field label="Nome" value={name} onChange={setName} autoFocus />
            <Field
              label="Sigla"
              value={code}
              onChange={(value) => setCode(value.toUpperCase())}
              className="lib-number"
            />
            <p className="lib-label">A sigla vai na etiqueta: {code.trim() || 'MAT'}7-0042</p>
          </>
        ),
      }}
    />
  );
}

/** The series textbooks can be registered for: a number from 1 to 12. */
function GradesCard() {
  const { lists } = useLibrary();
  const [number, setNumber] = useState('');
  return (
    <ListCard
      icon={GraduationCap}
      title="Séries"
      add="Nova"
      path="grades"
      editable={false}
      items={lists.grades.map((grade) => ({ id: grade, name: gradeName(grade) }))}
      onStart={() => setNumber('')}
      form={{
        body: number.trim() ? { number: Number(number) } : null,
        fields: <Field label="Ano" type="number" value={number} onChange={setNumber} autoFocus />,
      }}
    />
  );
}

type Place = Named & { path: string; depth: number };
function PlacesCard() {
  const { lists } = useLibrary();
  const [editing, setEditing] = useState<Place | null>(null);
  const [name, setName] = useState('');
  const [parent, setParent] = useState<string | null>(null);
  // Each by its own name, under the one it is in: that is the order they come in.
  const places: Place[] = lists.places.map((item) => {
    const parts = item.name.split(' > ');
    return { ...item, path: item.name, name: parts.at(-1)!, depth: parts.length - 1 };
  });
  return (
    <ListCard
      icon={MapPin}
      title="Locais"
      add="Novo"
      path="places"
      items={places}
      onStart={(item) => {
        setEditing(item);
        setName(item?.name ?? '');
        setParent(item?.parentId ? String(item.parentId) : null);
      }}
      form={{
        body: name.trim() ? { name, parentId: parent ? Number(parent) : null } : null,
        fields: (
          <>
            <Field label="Nome" value={name} onChange={setName} autoFocus />
            <Choice
              label="Dentro de"
              // Not the place itself nor a place inside it.
              items={lists.places.filter(
                (item) =>
                  !editing ||
                  (item.id !== editing.id && !item.name.startsWith(editing.path + ' > ')),
              )}
              value={parent}
              empty="Nenhum"
              onChange={setParent}
            />
          </>
        ),
      }}
    />
  );
}

/** Cadastros: subjects with their codes, series and places (spec §1). */
export function SettingsSection() {
  const { lists } = useLibrary();
  return (
    <Section icon={Shapes} title="Cadastros" note="Matérias, séries e locais">
      {lists === NO_LISTS ? (
        <DeskLinesSkeletonV1 lines={10} />
      ) : (
        <div className="lib-office">
          <SubjectsCard />
          <PlacesCard />
          <GradesCard />
        </div>
      )}
    </Section>
  );
}
