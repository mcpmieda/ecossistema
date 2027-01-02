import { lightAt } from '../../entrance';
import { LivingPage } from '../living/page';
import { useAnswer } from '../living/steps';
import { ComposedPage } from './page';
import { useShown } from './show';

/** The answer in the address: the page that Claude drew or, where it drew none, the one of the portal. */
export function AnswerPage({
  onAsk,
  ...page
}: Parameters<typeof LivingPage>[0] & Readonly<{ onAsk: (text: string) => void }>) {
  const { step } = useAnswer();
  const shown = useShown();
  if (!shown) return <LivingPage {...page} />;
  const { known, onOpen } = page;
  const { finals, ...own } = shown;
  return (
    <ComposedPage
      key={step}
      {...own}
      known={{ ...known, finals }}
      light={lightAt(known.now)}
      onOpen={({ group, student }) => onOpen(group.id, 'notas', student?.id ?? null, null)}
      onAsk={onAsk}
    />
  );
}
