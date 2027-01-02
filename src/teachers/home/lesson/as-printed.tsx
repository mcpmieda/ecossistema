import { Button, Label, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { useEffect, useRef, useState } from 'react';
import type { CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import { LESSON_KEY_V1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { readContent, under, whyOf } from '../../cloud/cloud-server';
import { PdfPage } from '../../cloud/pdf-page';
import type { Pdf } from '../../cloud/pdf-pages';
import type { Look } from './paper';
import type { Lesson } from './use-lesson';

/*
 * How the sheet is on paper (BN-DEC-230): the pages of the very file that is in the Nuvem, as they are printed, and not
 * something that looks like them.
 */
type Shown = { pdf: Pdf; of: string };
/** The pages of a file as it is by now; the ones of before stay until the new ones are there. */
function usePages(at: CloudTrailV1 | null, item: CloudItemV1 | undefined) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const last = useRef<Pdf | null>(null);
  const of = item ? `${item.id} ${item.version}` : '';
  useEffect(() => {
    if (!at || !item) return;
    const control = new AbortController();
    setWhy(null);
    void (async () => {
      try {
        const [{ openPages }, bytes] = await Promise.all([
          import('../../cloud/pdf-pages'),
          readContent(under(at, item.id), 'pdf', control.signal),
        ]);
        const pdf = await openPages(bytes);
        if (control.signal.aborted) return pdf.close();
        last.current?.close();
        last.current = pdf;
        setShown({ pdf, of });
      } catch (cause) {
        if (!control.signal.aborted) setWhy(whyOf(cause));
      }
    })();
    return () => control.abort();
  }, [of, turn]);
  useEffect(() => () => last.current?.close(), []);
  return { shown, why, isNow: shown?.of === of, again: () => setTurn((now) => now + 1) };
}

type Choice<Id extends string> = readonly { readonly id: Id; readonly label: string }[];
const COLUMNS: Choice<'auto' | '1' | '2'> = [
  { id: 'auto', label: 'Automático' },
  { id: '1', label: '1 coluna' },
  { id: '2', label: '2 colunas' },
];
const SPACES: Choice<Look['space']> = [
  { id: 'tight', label: 'Menos' },
  { id: 'usual', label: 'Normal' },
  { id: 'wide', label: 'Mais' },
];
function Choose<Id extends string>({
  label,
  choices,
  chosen,
  onChoose,
}: Readonly<{
  label: string;
  choices: Choice<Id>;
  chosen: Id;
  onChoose: (id: Id) => void;
}>) {
  return (
    <div className="ls-choose">
      <Label>{label}</Label>
      <ToggleButtonGroup
        aria-label={label}
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[chosen]}
        onSelectionChange={(keys) => {
          const [id] = keys as Set<Id>;
          if (id && id !== chosen) onChoose(id);
        }}
      >
        {choices.map((one) => (
          <ToggleButton key={one.id} id={one.id}>
            {one.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  );
}

export function AsPrinted({ lesson }: Readonly<{ lesson: Lesson }>) {
  const { filed, filing, look, isWriting } = lesson;
  const [isKey, setIsKey] = useState(false);
  const papers = filed?.papers ?? [];
  const hasKey = papers.length > 1;
  const item = papers[isKey && hasKey ? 1 : 0]?.item;
  const { shown, why, isNow, again } = usePages(filed?.at ?? null, item);
  const many = shown?.pdf.pages.length ?? 0;
  const isLate = isWriting || filing.state === 'going' || !isNow;
  const problem = filing.why ?? why;
  return (
    <div className="ls-printed" aria-label="Como fica no papel" role="group">
      <div className="ls-look">
        <Choose
          label="Colunas"
          choices={COLUMNS}
          chosen={look.columns === null ? 'auto' : (String(look.columns) as '1' | '2')}
          onChoose={(id) => lesson.lay({ columns: id === 'auto' ? null : (Number(id) as 1 | 2) })}
        />
        <Choose
          label="Espaço"
          choices={SPACES}
          chosen={look.space}
          onChoose={(space) => lesson.lay({ space })}
        />
        {hasKey ? (
          <Choose
            label="Arquivo"
            choices={[
              { id: 'test', label: 'Aluno' },
              { id: 'key', label: 'Gabarito' },
            ]}
            chosen={isKey ? 'key' : 'test'}
            onChoose={(id) => setIsKey(id === 'key')}
          />
        ) : null}
      </div>
      <output className="ls-sides">
        {problem ?? (isLate ? 'Atualizando o papel' : `${many} ${many === 1 ? 'lado' : 'lados'}`)}
      </output>
      {problem ? (
        <Button size="sm" variant="secondary" onPress={() => (why ? again() : void lesson.save())}>
          Tentar de novo
        </Button>
      ) : null}
      <div className="ls-sheets" aria-busy={isLate}>
        {shown ? (
          shown.pdf.pages.map((page) => (
            <PdfPage key={`${shown.of} ${page.number}`} page={page} isLarge={false} />
          ))
        ) : (
          <div className="ls-blank" aria-hidden="true" />
        )}
      </div>
      <span className="sr-only">{isKey ? LESSON_KEY_V1 : ''}</span>
    </div>
  );
}
