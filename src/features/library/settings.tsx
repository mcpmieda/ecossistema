import { useState } from 'react';
import { Button, Card } from '@heroui/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { gradeName, type Named } from '../../../shared/library/library';
import { api, errorText } from './api';
import { Choice, Field, Problem, useConfirm, useLibrary } from './ui';

type ListName = 'subjects' | 'places' | 'genres';
const LISTS: { id: ListName; title: string; hint: string }[] = [
  { id: 'subjects', title: 'Matérias', hint: 'A sigla vai na etiqueta do didático: MAT7-0042.' },
  { id: 'places', title: 'Locais', hint: '' },
  { id: 'genres', title: 'Gêneros', hint: '' },
];

function ListCard({
  list,
  title,
  hint,
}: Readonly<{ list: ListName; title: string; hint: string }>) {
  const { lists, changed } = useLibrary();
  const items = lists[list];
  const [editing, setEditing] = useState<Named | 'new' | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [parent, setParent] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [dialog, confirm] = useConfirm();
  const start = (item: Named | 'new') => {
    setEditing(item);
    setProblem(null);
    const named = item === 'new' ? null : item;
    // A place's name shows its path; editing takes its own last part.
    setName(named ? (named.name.split(' > ').at(-1) ?? named.name) : '');
    setCode(named?.code ?? '');
    setParent(named?.parentId ? String(named.parentId) : null);
  };
  const save = async () => {
    setProblem(null);
    try {
      const body = {
        name,
        ...(list === 'subjects' ? { code } : {}),
        ...(list === 'places' ? { parentId: parent ? Number(parent) : null } : {}),
      };
      if (editing === 'new') await api(`lists/${list}`, { body });
      else if (editing) await api(`lists/${list}/${editing.id}`, { method: 'PUT', body });
      setEditing(null);
      changed();
    } catch (error_) {
      setProblem(errorText(error_));
    }
  };
  return (
    <Card className="lib-card">
      <Card.Header className="lib-card__head">
        <Card.Title>{title}</Card.Title>
        <Button size="sm" variant="secondary" className="ml-auto" onPress={() => start('new')}>
          <Plus className="size-4" /> Novo
        </Button>
      </Card.Header>
      <Card.Content className="grid gap-1">
        {hint && <p className="text-xs text-muted">{hint}</p>}
        {editing && (
          <form
            className="lib-form__row"
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            <Field label="Nome" value={name} onChange={setName} className="flex-1" autoFocus />
            {list === 'subjects' && (
              <Field
                label="Sigla"
                value={code}
                onChange={(value) => setCode(value.toUpperCase())}
                className="lib-form__qty"
              />
            )}
            {list === 'places' && (
              <Choice
                label="Dentro de"
                // Not the place itself nor a place inside it (their paths start with its own).
                items={items.filter(
                  (item) =>
                    editing === 'new' ||
                    (item.name !== editing.name && !item.name.startsWith(editing.name + ' > ')),
                )}
                value={parent}
                empty="Nenhum"
                onChange={setParent}
              />
            )}
            <Button type="submit" size="sm" variant="primary">
              Salvar
            </Button>
            <Button size="sm" variant="ghost" onPress={() => setEditing(null)}>
              Cancelar
            </Button>
          </form>
        )}
        <Problem message={problem} />
        {items.length === 0 && <p className="text-sm text-muted">Nenhum cadastrado.</p>}
        <ul className="lib-rows">
          {items.map((item) => (
            <li key={item.id} className="lib-row">
              <span className="flex-1">{item.name}</span>
              {item.code && <span className="lib-code text-sm text-muted">{item.code}</span>}
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={`Editar ${item.name}`}
                onPress={() => start(item)}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={`Apagar ${item.name}`}
                onPress={async () => {
                  if (!(await confirm(`Apagar ${item.name}?`, undefined, 'Excluir'))) return;
                  try {
                    await api(`lists/${list}/${item.id}`, { method: 'DELETE' });
                    changed();
                  } catch (error_) {
                    setProblem(errorText(error_));
                  }
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      </Card.Content>
      {dialog}
    </Card>
  );
}

/** The series textbooks can be registered for: a number from 1 to 12. */
function GradesCard() {
  const { lists, changed } = useLibrary();
  const [adding, setAdding] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [dialog, confirm] = useConfirm();
  const run = async (work: () => Promise<unknown>) => {
    setProblem(null);
    try {
      await work();
      changed();
      return true;
    } catch (error_) {
      setProblem(errorText(error_));
      return false;
    }
  };
  return (
    <Card className="lib-card">
      <Card.Header className="lib-card__head">
        <Card.Title>Séries</Card.Title>
        <Button size="sm" variant="secondary" className="ml-auto" onPress={() => setAdding('')}>
          <Plus className="size-4" /> Nova
        </Button>
      </Card.Header>
      <Card.Content className="grid gap-1">
        {adding !== null && (
          <form
            className="lib-form__row"
            onSubmit={(event) => {
              event.preventDefault();
              void run(() => api('lists/grades', { body: { number: Number(adding) } })).then(
                (ok) => ok && setAdding(null),
              );
            }}
          >
            <Field
              label="Ano"
              type="number"
              value={adding}
              onChange={setAdding}
              className="lib-form__qty"
              autoFocus
            />
            <Button type="submit" size="sm" variant="primary">
              Salvar
            </Button>
            <Button size="sm" variant="ghost" onPress={() => setAdding(null)}>
              Cancelar
            </Button>
          </form>
        )}
        <Problem message={problem} />
        {lists.grades.length === 0 && <p className="text-sm text-muted">Nenhuma cadastrada.</p>}
        <ul className="lib-rows">
          {lists.grades.map((grade) => (
            <li key={grade} className="lib-row">
              <span className="flex-1">{gradeName(grade)}</span>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={`Apagar ${gradeName(grade)}`}
                onPress={async () => {
                  if (await confirm(`Apagar ${gradeName(grade)}?`, undefined, 'Excluir'))
                    await run(() => api(`lists/grades/${grade}`, { method: 'DELETE' }));
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      </Card.Content>
      {dialog}
    </Card>
  );
}

/** Cadastros: subjects with their codes, series, places and genres (spec §1). */
export function SettingsSection() {
  return (
    <div className="lib-grid">
      {LISTS.map((item) => (
        <ListCard key={item.id} list={item.id} title={item.title} hint={item.hint} />
      ))}
      <GradesCard />
    </div>
  );
}
