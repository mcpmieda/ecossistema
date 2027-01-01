import { Button } from '@heroui/react';
import { X } from 'lucide-react';
import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { classOf, SCHOOL } from '../../school';
import { subjectName } from '../../subjects';
import { ActivityFields, ClassesFor, hasRoom, NO_ROOM, typedIn } from '../activity';
import { together } from '../measures';
import { chosenOf, daysOffIn, isReady, placesOf, sameNamed, weekendsIn } from './draft';
import type { NewWork } from './use-new-work';
import './card.css';

/** The new activity in the middle of the page, with what was said of it in its fields: the same ones of the window of
 * "Nova atividade". The robot's field stays free under it, for what is still to be said, and nobody but the teacher
 * saves it. */
export function NewWorkCard({
  work: { draft, problem, busy, change, drop },
  onSave,
}: Readonly<{ work: NewWork; onSave: () => void }>) {
  const form = useId();
  const card = useRef<HTMLDialogElement>(null);
  const isOpen = draft !== null;
  useEffect(() => {
    if (!isOpen) return;
    const leave = ({ key, target }: KeyboardEvent) =>
      key === 'Escape' && card.current?.contains(target as Node) && drop();
    document.addEventListener('keydown', leave);
    return () => document.removeEventListener('keydown', leave);
  }, [isOpen]);
  if (!draft) return null;
  const places = placesOf(draft);
  const [tight = places[0]!] = chosenOf(draft);
  const { max } = typedIn(draft, tight.term);
  const same = sameNamed(draft);
  const [weekend] = weekendsIn(draft);
  const anyway = daysOffIn(draft).length ? 'Gravar mesmo assim' : 'Gravar';
  const warning =
    problem ||
    (same.length ? `O ${together.format(same)} já tem uma atividade com esse nome.` : '');
  const about = [...new Set(draft.classes.map((id) => subjectName(classOf(id).subject)))];
  const name = draft.name.trim();
  return (
    <div className="nw">
      <dialog ref={card} open className="nw-on" aria-label="Nova atividade">
        <header>
          <p>{[...(name ? ['Nova atividade'] : []), ...about, tight.term.name].join(', ')}</p>
          <h2 style={{ '--letters': Math.max(name.length, 14) } as CSSProperties}>
            {name || 'Nova atividade'}
          </h2>
          <Button isIconOnly variant="ghost" aria-label="Cancelar" onPress={drop}>
            <X size={20} />
          </Button>
        </header>
        <div className="ac nw-card">
          <form
            id={form}
            onSubmit={(event) => {
              event.preventDefault();
              onSave();
            }}
          >
            <ActivityFields key={draft.told} typed={draft} term={tight.term} onChange={change} />
            {SCHOOL.classes.length > 1 ? (
              <ClassesFor
                label="Turma"
                classes={places}
                fits={places.filter((place) => hasRoom(place, max)).map(({ group }) => group.id)}
                why={NO_ROOM}
                chosen={draft.classes}
                onChange={(classes) => change({ classes })}
              />
            ) : null}
          </form>
          <footer>
            <p role="alert" data-problem={problem !== ''}>
              {warning}
            </p>
            <Button variant="secondary" onPress={drop}>
              Cancelar
            </Button>
            <Button type="submit" form={form} isDisabled={!isReady(draft)} isPending={busy}>
              {weekend ? `Gravar no ${weekend.name}` : anyway}
            </Button>
          </footer>
        </div>
      </dialog>
    </div>
  );
}
