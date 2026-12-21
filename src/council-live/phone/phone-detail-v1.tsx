import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Drawer } from '@heroui/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type {
  CouncilLiveCardV1,
  CouncilLiveTermV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import { useBackClosesV1 } from './phone-back-v1';
import { IncidentKindsV1, IncidentListV1, PresenceV1, YearMapV1 } from './phone-records-v1';
import { numberOf, PhoneMarkV1 } from './phone-views-v1';

/*
 * What a teacher opens from the card: a component's three trimesters, and one trimester's
 * assessments; the student's year day by day; the disciplinary records. Bottom sheets (HeroUI's
 * Drawer), the card stays behind.
 */

type ComponentV1 = CouncilLiveCardV1['components'][number];
const TERMS_V1 = ['1º trimestre', '2º trimestre', '3º trimestre'];

/** How full a bar is: a mark over its maximum, between 0 and 1. */
function shareOf(mark: string | null, max: string | null) {
  const value = numberOf(mark);
  const top = numberOf(max);
  return value === null || !top ? 0 : Math.min(1, Math.max(0, value / top));
}

function SheetV1({
  open,
  onClose,
  children,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly children: ReactNode;
}) {
  useBackClosesV1(open, onClose);
  return (
    <Drawer.Backdrop isOpen={open} onOpenChange={(next) => !next && onClose()}>
      <Drawer.Content placement="bottom">
        <Drawer.Dialog className="ph-sheet">
          <Drawer.CloseTrigger className="ph-close" aria-label="Fechar" />
          {children}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

function TermRowV1({ term, label }: { readonly term: CouncilLiveTermV1; readonly label: string }) {
  return (
    <>
      <span className="ph-term__head">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums">
          <PhoneMarkV1
            mark={term.mark}
            partial={term.partial}
            className={term.low ? 'text-danger' : undefined}
          />
          {term.max ? <span className="text-muted"> / {term.max}</span> : null}
        </span>
      </span>
      <span className="ph-term__bar" data-low={term.low || undefined}>
        <i style={{ width: `${shareOf(term.mark, term.max) * 100}%` }} />
      </span>
    </>
  );
}

/** A component's trimesters; one tapped shows its assessments, and back shows the three again. */
export function SubjectSheetV1({
  component,
  onClose,
}: {
  readonly component: ComponentV1 | null;
  readonly onClose: () => void;
}) {
  const [at, setAt] = useState<number | null>(null);
  // The sheet closing still shows what it showed, not an empty one.
  const last = useRef(component);
  if (component) last.current = component;
  const shown = component ?? last.current;
  const subject = shown?.subject ?? null;
  // Each opening starts from the three trimesters.
  useEffect(() => {
    if (!component) setAt(null);
  }, [component]);
  // Over the sheet's own: back shows the three trimesters first.
  useBackClosesV1(component !== null && at !== null, () => setAt(null));
  const terms = shown?.terms ?? [];
  const term = at === null ? null : (terms[at] ?? null);
  const low = term ? term.low : shown?.below;
  const mark = term ? term.mark : shown?.mark;
  const partial = term ? term.partial : shown?.partial;
  let body: ReactNode = (
    <p className="m-0 text-sm text-muted">Os trimestres não chegaram a este celular.</p>
  );
  if (term) body = <AssessmentsV1 term={term} />;
  else if (terms.length)
    body = terms.map((each, index) => (
      <button
        key={TERMS_V1[index]}
        type="button"
        className="ph-term ph-term--pick"
        onClick={() => setAt(index)}
      >
        <TermRowV1 term={each} label={TERMS_V1[index]!} />
        {each.rec ? (
          <span className="ph-term__item ph-term__rec">
            <span>Recuperação</span>
            <span className="tabular-nums">{each.rec}</span>
          </span>
        ) : null}
        <ChevronRight size={15} className="ph-term__more" aria-hidden="true" />
      </button>
    ));
  return (
    <SheetV1 open={component !== null} onClose={onClose}>
      <Drawer.Header className="pr-14">
        {term ? (
          <button type="button" className="ph-sheet__back" onClick={() => setAt(null)}>
            <ChevronLeft size={18} aria-hidden="true" />
            Trimestres
          </button>
        ) : null}
        <Drawer.Heading className="text-lg leading-6 font-semibold">
          {term && at !== null ? `${TERMS_V1[at]} · ${subject}` : subject}
        </Drawer.Heading>
        <p className="m-0 text-sm text-muted">
          {term ? 'Nota do trimestre ' : 'Nota final '}
          <PhoneMarkV1
            mark={mark}
            partial={partial}
            className={`text-base tabular-nums ${low ? 'text-danger' : 'text-foreground'}`}
          />
          {term?.max ? ` de ${term.max}` : null}
        </p>
      </Drawer.Header>
      <Drawer.Body className="ph-sheet__body">{body}</Drawer.Body>
    </SheetV1>
  );
}

/** The colour of an assessment's mark, the bar's: the red of the trimester's mark, or the darker
 * shade of the bar's green (the bar's own is too light to read as text). None without a mark. */
function inkOfV1(item: NonNullable<CouncilLiveTermV1['items']>[number], low: boolean) {
  if (!item.max || item.value === null || item.value === 'Não fez') return undefined;
  return low ? 'text-danger' : 'text-success-soft-foreground';
}

/** One trimester's assessments and its recovery. */
function AssessmentsV1({ term }: { readonly term: CouncilLiveTermV1 }) {
  return (
    <section className="ph-term">
      {term.items?.map((item, index) => (
        <div key={`${item.label}:${index}`} className="ph-term__line">
          <span>{item.label}</span>
          {/* Each assessment against the year's minimum; one without its own mark (no value or
              maximum), by its trimester. */}
          <span className="ph-term__bar" data-low={(item.low ?? term.low) || undefined}>
            <i style={{ width: `${shareOf(item.value, item.max) * 100}%` }} />
          </span>
          <span className="tabular-nums">
            <span className={inkOfV1(item, item.low ?? term.low)}>{item.value ?? '—'}</span>
            {item.max && item.value !== 'Não fez' ? (
              <span className="text-muted"> / {item.max}</span>
            ) : null}
          </span>
        </div>
      ))}
      {term.items?.length === 0 ? (
        <p className="m-0 text-sm text-muted">Sem avaliações lançadas.</p>
      ) : null}
      {term.items === null ? (
        <p className="m-0 text-sm text-muted">As avaliações não chegaram a este celular.</p>
      ) : null}
      {term.rec ? (
        <div className="ph-term__item ph-term__rec">
          <span>Recuperação</span>
          <span className="tabular-nums">{term.rec}</span>
        </div>
      ) : null}
    </section>
  );
}

/** The student's disciplinary records. */
export function IncidentsSheetV1({
  card,
  open,
  onClose,
}: {
  readonly card: CouncilLiveCardV1;
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  const incidents = card.incidents ?? [];
  return (
    <SheetV1 open={open} onClose={onClose}>
      <Drawer.Header className="pr-14">
        <Drawer.Heading className="text-lg leading-6 font-semibold">
          Ocorrências · {incidents.length}
        </Drawer.Heading>
        <p className="m-0 text-sm text-muted">
          <IncidentKindsV1 incidents={incidents} />
        </p>
      </Drawer.Header>
      <Drawer.Body className="ph-sheet__body">
        <IncidentListV1 incidents={incidents} />
      </Drawer.Body>
    </SheetV1>
  );
}

/** The student's year day by day. */
export function YearSheetV1({
  card,
  open,
  onClose,
}: {
  readonly card: CouncilLiveCardV1;
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  const { attendance, presence } = card;
  if (!attendance) return null;
  return (
    <SheetV1 open={open} onClose={onClose}>
      <Drawer.Header className="pr-14">
        <Drawer.Heading className="text-lg leading-6 font-semibold">
          Frequência do ano
        </Drawer.Heading>
        <p className="m-0 text-sm text-muted">
          <PresenceV1 presence={presence} attendance={attendance} />
        </p>
      </Drawer.Header>
      <Drawer.Body className="ph-sheet__body">
        <YearMapV1 attendance={attendance} />
      </Drawer.Body>
    </SheetV1>
  );
}
