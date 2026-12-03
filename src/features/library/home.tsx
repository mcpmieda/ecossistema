import { useEffect } from 'react';
import { Card, Chip } from '@heroui/react';
import { AlertTriangle, BookMarked, BookOpen, UserMinus } from 'lucide-react';
import type { Overview } from '../../../shared/library/library';
import { useLoad } from './api';
import { Loading, Problem, useLibrary } from './ui';

function Stat({ label, value, tone }: Readonly<{ label: string; value: number; tone?: string }>) {
  return (
    <div className="lib-stat" data-tone={tone}>
      <span className="lib-stat__value">{value}</span>
      <span className="lib-stat__label">{label}</span>
    </div>
  );
}

/** Início: the two collections at a glance, what needs attention and who left with a book. */
export function HomeSection() {
  const { version, openReader, openCopy, openTitle } = useLibrary();
  const { data, error, loading, reload } = useLoad<Overview>('overview', version);
  // Back to this tab or window: the numbers of the day, with what others did meanwhile.
  useEffect(() => {
    window.addEventListener('focus', reload);
    return () => window.removeEventListener('focus', reload);
  }, [reload]);
  if (!data) return loading ? <Loading /> : <Problem message={error} />;
  return (
    <div className="lib-grid">
      <Card className="lib-card">
        <Card.Header className="lib-card__head">
          <BookOpen className="size-4 text-accent" />
          <Card.Title>Literário</Card.Title>
        </Card.Header>
        <Card.Content className="lib-stats">
          <Stat label="livros" value={data.lit.titles} />
          <Stat label="exemplares" value={data.lit.copies} />
          <Stat label="na estante" value={data.lit.available} tone="success" />
          <Stat label="emprestados" value={data.lit.out} />
          <Stat
            label="atrasados"
            value={data.lit.overdue}
            tone={data.lit.overdue ? 'danger' : undefined}
          />
          <Stat label="sumiram" value={data.lit.missing} />
          <Stat
            label="perdidos"
            value={data.lit.lost}
            tone={data.lit.lost ? 'danger' : undefined}
          />
        </Card.Content>
      </Card>
      <Card className="lib-card">
        <Card.Header className="lib-card__head">
          <BookMarked className="size-4 text-accent" />
          <Card.Title>Didáticos</Card.Title>
        </Card.Header>
        <Card.Content className="lib-stats">
          <Stat label="livros" value={data.did.titles} />
          <Stat label="exemplares" value={data.did.copies} />
          <Stat label="entregues" value={data.did.delivered} />
          <Stat
            label="perdidos"
            value={data.did.lost}
            tone={data.did.lost ? 'danger' : undefined}
          />
        </Card.Content>
      </Card>

      <Card className="lib-card lib-grid__wide">
        <Card.Header className="lib-card__head">
          <AlertTriangle className="size-4 text-warning" />
          <Card.Title>Precisa de atenção</Card.Title>
        </Card.Header>
        <Card.Content>
          {data.attention.length === 0 ? (
            <p className="text-sm text-muted">Tudo em dia.</p>
          ) : (
            <div className="lib-attention">
              {data.attention.map((item) => (
                <details key={item.key} className="lib-attention__item">
                  <summary>
                    <Chip
                      size="sm"
                      variant="soft"
                      color={item.key === 'overdue' ? 'danger' : 'warning'}
                    >
                      {item.count}
                    </Chip>
                    {item.label}
                  </summary>
                  <ul>
                    {item.items.map((line) => (
                      <li key={line.code ?? `${line.titleId}${line.label}`}>
                        <button
                          type="button"
                          className="lib-link font-normal"
                          onClick={() =>
                            line.code ? openCopy(line.code) : openTitle(line.titleId!)
                          }
                        >
                          {line.label}
                        </button>
                      </li>
                    ))}
                    {item.count > item.items.length && (
                      <li className="text-muted">e mais {item.count - item.items.length}…</li>
                    )}
                  </ul>
                </details>
              ))}
            </div>
          )}
        </Card.Content>
      </Card>

      <Card className="lib-card lib-grid__wide">
        <Card.Header className="lib-card__head">
          <UserMinus className="size-4 text-danger" />
          <Card.Title>Saíram da escola com livro</Card.Title>
          <Chip size="sm" variant="soft">
            {data.left.length}
          </Chip>
        </Card.Header>
        <Card.Content>
          {data.left.length === 0 ? (
            <p className="text-sm text-muted">Ninguém.</p>
          ) : (
            <ul className="lib-rows">
              {data.left.map((reader) => (
                <li key={reader.person.type + reader.person.id}>
                  <button
                    type="button"
                    className="lib-row"
                    onClick={() => openReader(reader.person)}
                  >
                    <span className="font-medium">{reader.name}</span>
                    <span className="text-muted">{reader.group}</span>
                    <span className="lib-row__end">{reader.books.join(' · ')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card.Content>
      </Card>
    </div>
  );
}
