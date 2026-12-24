import { Skeleton } from '@heroui/react';
import {
  BookCheck,
  BookMarked,
  BookOpen,
  BookX,
  Clock,
  ImageOff,
  Library,
  type LucideIcon,
  MapPinOff,
  Printer,
  SearchX,
  TimerOff,
  UserMinus,
  Warehouse,
} from 'lucide-react';
import type { Overview, Reader } from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskGroupV1,
  DeskPersonV1,
  DeskRingV1,
  DeskStatsV1,
  DeskStatV1,
  type DeskPartV1,
  type DeskToneV1,
} from '../../shared/ui/desk-v1';
import { useLoad } from './api';
import { Section } from './find';
import { ReaderLine } from './person';
import { libraryHref, type LibrarySection } from './sections';
import { DataTable } from './table';
import { plural, Problem, useLibrary } from './ui';

const PERCENT = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });

/** A number of the collection, and the list it opens already narrowed to it. */
type Part = {
  id: string;
  label: string;
  icon: LucideIcon;
  tone: DeskToneV1;
  value: number;
  to: [LibrarySection, string?];
};
const literary = (lit: Overview['lit'] | undefined): Part[] => [
  {
    id: 'available',
    label: 'Na estante',
    icon: Warehouse,
    tone: 'success',
    value: lit?.available ?? 0,
    to: ['literario', 'disponivel'],
  },
  {
    id: 'out',
    label: 'Emprestados',
    icon: BookOpen,
    tone: 'accent',
    value: lit?.out ?? 0,
    to: ['literario', 'emprestados'],
  },
  {
    id: 'missing',
    label: 'Sumiram',
    icon: SearchX,
    tone: 'warning',
    value: lit?.missing ?? 0,
    to: ['literario', 'sumiu'],
  },
  {
    id: 'lost',
    label: 'Perdidos',
    icon: BookX,
    tone: 'danger',
    value: lit?.lost ?? 0,
    to: ['literario', 'perdido'],
  },
];
const textbooks = (did: Overview['did'] | undefined): Part[] => [
  {
    id: 'delivered',
    label: 'Entregues',
    icon: BookCheck,
    tone: 'accent',
    value: did?.delivered ?? 0,
    to: ['didaticos'],
  },
  {
    id: 'available',
    label: 'Na escola',
    icon: Warehouse,
    tone: 'success',
    value: did?.available ?? 0,
    to: ['didaticos', 'livros'],
  },
  {
    id: 'missing',
    label: 'Sumiram',
    icon: SearchX,
    tone: 'warning',
    value: did?.missing ?? 0,
    to: ['didaticos', 'sumiu'],
  },
  {
    id: 'lost',
    label: 'Perdidos',
    icon: BookX,
    tone: 'danger',
    value: did?.lost ?? 0,
    to: ['didaticos', 'perdido'],
  },
];
const go = ([section, only]: Part['to']) => {
  window.location.hash = libraryHref(section, only);
};

/** One collection: where its copies are, round a ring, and each part leading to its books. */
function Collection({
  icon,
  title,
  data,
  parts,
  lead,
  leadLabel,
}: Readonly<{
  icon: LucideIcon;
  title: string;
  data: { titles: number; copies: number } | undefined;
  parts: Part[];
  /** The part the middle of the ring tells. */
  lead: string;
  leadLabel: string;
}>) {
  const share = (value: number) => (data?.copies ? value / data.copies : 0);
  const main = parts.find((part) => part.id === lead)!;
  return (
    <DeskCardV1
      icon={icon}
      title={title}
      count={data ? plural(data.titles, 'livro', 'livros') : null}
      note={data ? plural(data.copies, 'exemplar', 'exemplares') : undefined}
      reading={!data}
    >
      <div className="lib-collection">
        <DeskRingV1 parts={parts satisfies DeskPartV1[]}>
          <strong>{data ? PERCENT.format(share(main.value)) : '—'}</strong>
          <span>{leadLabel}</span>
        </DeskRingV1>
        <DeskStatsV1 label={title}>
          {parts.map((part) => (
            <DeskStatV1
              key={part.id}
              icon={part.icon}
              tone={part.tone}
              label={part.label}
              value={data ? part.value.toLocaleString('pt-BR') : '—'}
              note={data ? PERCENT.format(share(part.value)) : undefined}
              share={share(part.value)}
              onOpen={() => go(part.to)}
            />
          ))}
        </DeskStatsV1>
      </div>
    </DeskCardV1>
  );
}

/** What is still to be completed in the books, each one opening the books it counts. */
const pending = ({ lit, did }: Overview) =>
  [
    {
      label: 'Empréstimos atrasados',
      icon: Clock,
      count: lit.overdue,
      to: ['literario', 'atrasados'] as Part['to'],
    },
    {
      label: 'Literários sem etiqueta',
      icon: Printer,
      count: lit.noLabel,
      to: ['literario', 'sem-etiqueta'] as Part['to'],
    },
    {
      label: 'Didáticos sem etiqueta',
      icon: Printer,
      count: did.noLabel,
      to: ['didaticos', 'sem-etiqueta'] as Part['to'],
    },
    {
      label: 'Livros sem local',
      icon: MapPinOff,
      count: lit.noPlace,
      to: ['literario', 'sem-local'] as Part['to'],
    },
    {
      label: 'Livros sem foto',
      icon: ImageOff,
      count: lit.noPhoto,
      to: ['literario', 'sem-foto'] as Part['to'],
    },
    {
      label: 'Didáticos de ciclo vencido',
      icon: TimerOff,
      count: did.expired,
      to: ['didaticos', 'vencido'] as Part['to'],
    },
  ].filter((item) => item.count > 0);

type Away = Reader & { books: string[] };

/** Início: the collections at a glance, what is to be done and who is away with a book. */
export function HomeSection() {
  const { version, openReader } = useLibrary();
  const { data, error } = useLoad<Overview>('overview', version, true);
  const todo = data && pending(data);
  return (
    <Section
      icon={Library}
      title="Biblioteca"
      note={
        data
          ? `${(data.lit.copies + data.did.copies).toLocaleString('pt-BR')} exemplares no acervo`
          : 'Acervo da escola'
      }
      choices={
        (todo ? todo.length > 0 : !error) && (
          <DeskGroupV1 label="Para fazer">
            {todo ? (
              <ul className="lib-todo">
                {todo.map((item) => (
                  <li key={item.label}>
                    <button type="button" onClick={() => go(item.to)}>
                      <item.icon size={15} aria-hidden="true" />
                      <span>{item.label}</span>
                      <b>{item.count.toLocaleString('pt-BR')}</b>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Skeleton className="h-[1.9rem] rounded-full" />
            )}
          </DeskGroupV1>
        )
      }
    >
      <Problem message={error} retry />
      <div className="lib-collections">
        <Collection
          icon={BookOpen}
          title="Literários"
          data={data?.lit}
          parts={literary(data?.lit)}
          lead="available"
          leadLabel="na estante"
        />
        <Collection
          icon={BookMarked}
          title="Didáticos"
          data={data?.did}
          parts={textbooks(data?.did)}
          lead="delivered"
          leadLabel="entregues"
        />
      </div>
      {data && data.away.length > 0 && (
        <DeskCardV1
          icon={UserMinus}
          tone="warning"
          title="Com livro, sem turma ou fora da escola"
          count={data.away.length}
        >
          <DataTable<Away>
            label="Leitores com livro, sem turma ou fora da escola"
            rows={data.away}
            rowKey={({ person }) => person.type + person.id}
            tone={(reader) => (reader.left ? 'danger' : 'warning')}
            onOpen={(reader) => openReader(reader.person)}
            columns={[
              { id: 'reader', label: 'Leitor', render: (reader) => <ReaderLine reader={reader} /> },
              {
                id: 'books',
                label: 'Livros',
                render: (reader) => (
                  <DeskPersonV1
                    name={plural(reader.books.length, 'livro', 'livros')}
                    note={reader.books.join(', ')}
                  />
                ),
              },
            ]}
          />
        </DeskCardV1>
      )}
    </Section>
  );
}
