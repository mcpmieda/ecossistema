import { useState } from 'react';
import { BookOpen, BookUp } from 'lucide-react';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import { Section } from './find';
import { LoanList } from './loans';
import { libraryOnlyFromHash } from './sections';
import { TitleList } from './titles';

type View = 'livros' | 'emprestados';
/** What the Início opens here that is a loan, not a book. */
const LOANS = new Set(['emprestados', 'atrasados']);

/** Literário: the books and who has them. */
export function LiterarySection() {
  // What a number of the Início asked for: only of the first list drawn.
  const [only, setOnly] = useState(() => libraryOnlyFromHash(window.location.hash));
  const [view, setView] = useState<View>(only && LOANS.has(only) ? 'emprestados' : 'livros');
  return (
    <Section
      icon={BookOpen}
      title="Literário"
      note={view === 'livros' ? 'Acervo de leitura' : 'Quem está com cada livro'}
      list={view === 'livros' ? 'lit' : undefined}
      choices={
        <DeskChoiceV1<View>
          strong
          label="Literário"
          value={view}
          onChange={(next) => {
            setView(next);
            setOnly(null);
          }}
          items={[
            { id: 'livros', label: 'Livros', icon: <BookOpen aria-hidden /> },
            { id: 'emprestados', label: 'Emprestados', icon: <BookUp aria-hidden /> },
          ]}
        />
      }
    >
      {view === 'livros' ? <TitleList kind="lit" only={only} /> : <LoanList only={only} />}
    </Section>
  );
}
