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
import {
  Choice,
  ConditionPicker,
  Held,
  Loading,
  plural,
  Problem,
  StatusChip,
  useLibrary,
} from './ui';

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

/**
 * Inventário in three steps a first-timer follows (spec §8): choose the place and start (or go on
 * with a check left halfway), find the books by camera or by ticking, then end and save.
 */
export function InventorySection() {
  const { lists, changed, version } = useLibrary();
  const [place, setPlace] = useState<string | null>(null);
  const [step, setStep] = useState<'choose' | 'check' | 'end'>('choose');
  const key = place ?? 'all';
  const { data, error, loading, held } = useLoad<Item[]>(
    `inventory${place ? '?place=' + place : ''}`,
    version,
    true,
  );
  const [marks, setMarks] = useState<Marks>({});
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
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
      setStep('choose');
      changed();
    } catch (error_) {
      setProblem(errorText(error_));
    }
  };

  const shelf = items.filter((item) => !item.out).length;
  const found = items.filter((item) => marks[item.id]?.found).length;
  const begun = Object.keys(marks).length > 0;
  const placeName = lists.places.find((item) => String(item.id) === place)?.name ?? 'Todo o acervo';

  return (
    <Card className="lib-card">
      <Card.Content className="grid gap-2">
        <Problem message={error ?? problem} />
        {loading && !data && <Loading />}

        {step === 'choose' && (
          <div className="lib-box lib-start">
            <Choice
              label="Onde conferir"
              items={lists.places}
              value={place}
              empty="Todo o acervo"
              onChange={(value) => {
                setMissing(new Set());
                setPlace(value);
              }}
            />
            <Held held={held}>
              <p className="text-sm text-muted">
                {plural(shelf, 'livro', 'livros')} para conferir
                {begun && ` · ${found} já ${found === 1 ? 'achado' : 'achados'}`}
              </p>
            </Held>
            <div className="lib-start__actions">
              {begun && (
                <Button variant="ghost" onPress={() => update(() => ({}))}>
                  Recomeçar do zero
                </Button>
              )}
              <Button variant="primary" isDisabled={!shelf} onPress={() => setStep('check')}>
                {begun ? 'Continuar conferência' : 'Começar conferência'}
              </Button>
            </div>
          </div>
        )}

        {step === 'check' && (
          <>
            <div className="lib-toolbar">
              <p className="lib-big">
                {placeName}{' '}
                <span className="text-sm text-muted">
                  · {found} de {shelf} achados
                </span>
              </p>
              <span className="lib-toolbar__end">
                <Button variant="primary" onPress={() => setScanning(true)}>
                  <ScanLine className="size-4" /> Ler com a câmera
                </Button>
              </span>
            </div>
            <div className="lib-check">
              <div className="lib-check__row lib-check__head">
                <span>Achei</span>
                <span>Livro</span>
                <span className="lib-check__all">
                  <span className="lib-check__label">Estado de todos:</span>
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
            <div className="lib-step__foot">
              <Button variant="ghost" onPress={() => setStep('choose')}>
                Voltar
              </Button>
              <Button
                variant="primary"
                onPress={() => {
                  setMissing(new Set(notFound.map((item) => item.id)));
                  setStep('end');
                }}
              >
                Concluir conferência
              </Button>
            </div>
          </>
        )}

        {step === 'end' && (
          <div className="lib-box">
            <p className="lib-big">
              {notFound.length
                ? `Não achados: ${plural(notFound.length, 'livro', 'livros')}`
                : 'Todos os livros foram achados.'}
            </p>
            {notFound.length > 0 && (
              <p className="text-sm text-muted">Os marcados ficam como SUMIU.</p>
            )}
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
            <div className="lib-step__foot">
              <Button variant="ghost" onPress={() => setStep('check')}>
                Voltar à conferência
              </Button>
              <Button variant="primary" onPress={() => void finish()}>
                Salvar
              </Button>
            </div>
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
