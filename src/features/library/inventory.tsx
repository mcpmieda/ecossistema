import { useEffect, useState } from 'react';
import { Button, Card, Checkbox } from '@heroui/react';
import { ScanLine } from 'lucide-react';
import {
  CONDITIONS,
  CONDITION_LABELS,
  type Condition,
  type Status,
} from '../../../shared/library/library';
import { api, errorText, useLoad } from './api';
import { Scanner } from './scanner';
import { Choice, ConditionPicker, Loading, plural, Problem, StatusChip, useLibrary } from './ui';

type Item = {
  id: number;
  code: string;
  title: string;
  status: Status;
  condition: Condition | null;
  out: boolean;
};
type Marks = Record<number, { found: boolean; condition: Condition | null }>;

/** A check stays in this browser until finished, so a long shelf can be done in parts. */
const draftKey = (place: string) => `library-inventory:${place}`;
const readDraft = (place: string): Marks => {
  try {
    return JSON.parse(localStorage.getItem(draftKey(place)) ?? '{}') as Marks;
  } catch {
    return {};
  }
};

/** Inventário: a place's books, found by camera or by ticking, with their state (spec §8). */
export function InventorySection() {
  const { lists, changed, version } = useLibrary();
  const [place, setPlace] = useState<string | null>(null);
  const key = place ?? 'all';
  const { data, error, loading } = useLoad<Item[]>(
    `inventory${place ? '?place=' + place : ''}`,
    version,
  );
  const [marks, setMarks] = useState<Marks>({});
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  const [missing, setMissing] = useState<Set<number>>(new Set());
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => setMarks(readDraft(key)), [key]);
  const update = (change: (all: Marks) => Marks) =>
    setMarks((all) => {
      const next = change(all);
      try {
        localStorage.setItem(draftKey(key), JSON.stringify(next));
      } catch {
        // Without storage the check still works; it just does not survive a reload.
      }
      return next;
    });

  const items = data ?? [];
  const mark = (id: number, patch: Partial<Marks[number]>) =>
    update((all) => ({
      ...all,
      [id]: { found: true, condition: all[id]?.condition ?? null, ...patch },
    }));
  // The whole column is found in that state, except a state chosen on a row or a book unticked.
  const column = (condition: Condition) =>
    update((all) => {
      const next = { ...all };
      for (const item of items) {
        const entry = all[item.id];
        if (!item.out && entry?.found !== false && !entry?.condition)
          next[item.id] = { found: true, condition };
      }
      return next;
    });
  const notFound = items.filter((item) => !item.out && !marks[item.id]?.found);

  const finish = async () => {
    setProblem(null);
    try {
      await api('inventory', {
        body: {
          // Only what changes: a state chosen, or a book that had "sumiu" and is here.
          found: items
            .filter(
              (item) =>
                marks[item.id]?.found && (marks[item.id]!.condition || item.status === 'sumiu'),
            )
            .map((item) => ({ id: item.id, condition: marks[item.id]!.condition })),
          missing: [...missing],
        },
      });
      update(() => ({}));
      setEnding(false);
      changed();
    } catch (error_) {
      setProblem(errorText(error_));
    }
  };

  return (
    <Card className="lib-card">
      <Card.Content className="grid gap-2">
        <div className="lib-toolbar">
          <Choice
            label="Local"
            items={lists.places}
            value={place}
            empty="Todo o acervo"
            onChange={(value) => {
              // Another place: the end of the previous check no longer applies.
              setEnding(false);
              setMissing(new Set());
              setPlace(value);
            }}
          />
          <span className="lib-toolbar__end">
            <span className="text-sm text-muted">
              {items.filter((item) => marks[item.id]?.found).length} de{' '}
              {items.filter((item) => !item.out).length} achados
            </span>
            <Button variant="primary" onPress={() => setScanning(true)}>
              <ScanLine className="size-4" /> Ler com a câmera
            </Button>
            <Button
              variant="secondary"
              isDisabled={!items.length}
              onPress={() => {
                setMissing(new Set(notFound.map((item) => item.id)));
                setEnding(true);
              }}
            >
              Terminar
            </Button>
          </span>
        </div>
        <Problem message={error ?? problem} />
        {loading && !data && <Loading />}

        {ending ? (
          <div className="lib-box">
            <p className="lib-big">
              {notFound.length
                ? `Não achados: ${plural(notFound.length, 'livro', 'livros')}`
                : 'Todos os livros foram achados.'}
            </p>
            {notFound.map((item) => (
              <Checkbox
                key={item.id}
                isSelected={missing.has(item.id)}
                onChange={(on) =>
                  setMissing((all) => {
                    const next = new Set(all);
                    if (on) next.add(item.id);
                    else next.delete(item.id);
                    return next;
                  })
                }
              >
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <span>
                    <span className="lib-code">{item.code}</span> · {item.title}
                  </span>
                </Checkbox.Content>
              </Checkbox>
            ))}
            <div className="flex gap-1">
              <Button variant="secondary" onPress={() => setEnding(false)}>
                Voltar
              </Button>
              <Button variant="primary" onPress={() => void finish()}>
                {missing.size ? `Salvar e marcar ${missing.size} como SUMIU` : 'Salvar'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="lib-check">
            <div className="lib-check__row lib-check__head">
              <span>Achei</span>
              <span>Livro</span>
              <span className="lib-check__all">
                Todos:
                {CONDITIONS.map((condition) => (
                  <Button
                    key={condition}
                    size="sm"
                    variant="ghost"
                    onPress={() => column(condition)}
                  >
                    {CONDITION_LABELS[condition]}
                  </Button>
                ))}
              </span>
            </div>
            {items.map((item) => (
              <div
                key={item.id}
                className="lib-check__row"
                data-found={marks[item.id]?.found || undefined}
              >
                {item.out ? (
                  <span />
                ) : (
                  <Checkbox
                    aria-label={`Achei ${item.code}`}
                    isSelected={marks[item.id]?.found ?? false}
                    onChange={(found) => mark(item.id, { found })}
                  >
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                    </Checkbox.Content>
                  </Checkbox>
                )}
                <span>
                  <span className="lib-code text-xs text-muted">{item.code}</span> {item.title}{' '}
                  {item.out && <StatusChip status={item.status} kind="lit" />}
                </span>
                {!item.out && (
                  <ConditionPicker
                    value={marks[item.id]?.condition ?? item.condition}
                    onChange={(condition) => mark(item.id, { condition })}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </Card.Content>
      <Scanner
        open={scanning}
        onClose={() => setScanning(false)}
        title="Conferir com a câmera"
        status={status}
        onCode={(code) => {
          const item = items.find((entry) => entry.code === code);
          if (!item) return setStatus(`${code} não é deste local`);
          mark(item.id, { found: true });
          setStatus(`${code} · ${item.title}`);
        }}
      />
    </Card>
  );
}
