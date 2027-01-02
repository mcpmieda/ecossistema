import { Button, Drawer } from '@heroui/react';
import { Bot, UserRound } from 'lucide-react';
import '../history.css';
import type { Done, Lesson } from './use-lesson';

const timeOf = (at: number) =>
  new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function Point({
  point: { at, by, line },
  isNow,
  onBack,
}: Readonly<{ point: Done; isNow: boolean; onBack: () => void }>) {
  return (
    <li data-now={isNow}>
      <i aria-hidden="true">{by === 'robot' ? <Bot size={17} /> : <UserRound size={16} />}</i>
      <div>
        <strong>{line}</strong>
        <small>
          {[by && (by === 'robot' ? 'Robô' : 'Você'), timeOf(at)].filter(Boolean).join(', ')}
        </small>
      </div>
      {isNow ? (
        <em>Agora</em>
      ) : (
        <Button size="sm" variant="secondary" onPress={onBack}>
          Voltar para aqui
        </Button>
      )}
    </li>
  );
}
/** What was done to the sheet, the last thing on top, and the way back to any of it. */
export function StoryDrawer({
  lesson,
  phone,
  onClose,
}: Readonly<{ lesson: Lesson; phone: boolean; onClose: () => void }>) {
  const points = lesson.done().reverse();
  return (
    <Drawer.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Drawer.Content placement={phone ? 'bottom' : 'right'}>
        <Drawer.Dialog className="tl">
          {phone ? <Drawer.Handle /> : null}
          <Drawer.CloseTrigger aria-label="Fechar" />
          <Drawer.Header>
            <div>
              <Drawer.Heading>Histórico da folha</Drawer.Heading>
            </div>
          </Drawer.Header>
          <Drawer.Body>
            {points.length ? (
              <ol className="ls-story">
                {points.map((point, at) => (
                  <Point
                    key={point.id}
                    point={point}
                    isNow={at === 0}
                    onBack={() => void lesson.backTo(point.id)}
                  />
                ))}
              </ol>
            ) : (
              <p className="tl-empty">Nada mudou nesta folha ainda.</p>
            )}
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
