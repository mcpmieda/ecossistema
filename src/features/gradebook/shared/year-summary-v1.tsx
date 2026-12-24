import './year-summary-v1.css';
import { useId } from 'react';
import { Button } from '@heroui/react';
import { ArrowLeftRight, CircleCheck, CircleX, Clock3, GraduationCap } from 'lucide-react';
import { ReadingTraceV1 } from '../../../shared/ui/reading-trace-v1';
import {
  countYearV1,
  useYearSituationsV1,
  type YearCountsV1,
  type YearGroupIdV1,
} from './year-situations-v1';

/** Each group in the colour of what it means, with its icon: never the colour alone. */
const GROUP_LOOK_V1: Record<YearGroupIdV1, { tone: string; icon: typeof CircleCheck }> = {
  approved: { tone: 'success', icon: CircleCheck },
  failed: { tone: 'danger', icon: CircleX },
  open: { tone: 'warning', icon: Clock3 },
  other: { tone: 'neutral', icon: ArrowLeftRight },
};

/** The approval and each group's share alike, to a tenth: the cards add up to what leads. */
const RATE_V1 = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });
const shareOfV1 = (part: number, whole: number) => (whole > 0 ? part / whole : 0);
const studentsV1 = (count: number) => `${count} ${count === 1 ? 'aluno' : 'alunos'}`;
type GroupV1Data = YearCountsV1['groups'][number];
/** What a group's shares are of: the approval's base for those in it, everyone for the others
 * (who left, the assisted and the like, outside the approval). */
const baseOfV1 = (group: GroupV1Data, counts: YearCountsV1) =>
  group.id === 'other' ? counts.total : counts.counted;
/** A group's share of the approval's base; none for the others, which are outside it. */
const groupShareV1 = (group: GroupV1Data, counts: YearCountsV1) =>
  group.id === 'other' ? null : RATE_V1.format(shareOfV1(group.total, counts.counted));

/** The whole split in its groups, one block each in proportion, a gap between them; the groups
 * under it name each one with its count. */
function SplitBarV1({ counts }: Readonly<{ counts: YearCountsV1 }>) {
  const parts = counts.groups.filter((group) => group.total > 0);
  return (
    <div
      className="year-summary__split"
      role="img"
      aria-label={counts.groups
        .map((group) => `${group.title}: ${studentsV1(group.total)}`)
        .join('; ')}
    >
      {parts.map((group) => (
        <span
          key={group.id}
          data-tone={GROUP_LOOK_V1[group.id].tone}
          style={{ flexGrow: group.total }}
          title={[
            `${group.title}: ${studentsV1(group.total)}`,
            groupShareV1(group, counts) ?? undefined,
          ]
            .filter(Boolean)
            .join(' · ')}
        />
      ))}
    </div>
  );
}

/** One group: its total and share, and each of its situations with a bar of its share. */
function GroupV1({
  group,
  counts,
  pending,
}: Readonly<{ group: GroupV1Data; counts: YearCountsV1; pending: boolean }>) {
  const { tone, icon: Icon } = GROUP_LOOK_V1[group.id];
  const figure = (count: number) => (pending ? '—' : String(count));
  const base = baseOfV1(group, counts);
  const share = pending ? null : groupShareV1(group, counts);
  return (
    <section className="year-summary__group" data-tone={tone} aria-label={group.title}>
      <header className="year-summary__group-head">
        <span className="year-summary__group-icon" aria-hidden="true">
          <Icon size={15} />
        </span>
        <h4>{group.title}</h4>
      </header>
      <p className="year-summary__group-figures">
        <strong>{figure(group.total)}</strong>
        {share ? <span>{share}</span> : null}
      </p>
      <ul className="year-summary__items">
        {group.items.map((item) => (
          <li key={item.label} data-empty={item.count === 0 || undefined}>
            <span className="year-summary__item-label">{item.label}</span>
            <b>{figure(item.count)}</b>
            <span className="year-summary__item-bar" aria-hidden="true">
              <span style={{ inlineSize: `${shareOfV1(item.count, base) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Under the rate: the approved among the students of its base (a blank line while nothing is
 * read). */
function baseLineV1(pending: boolean, counts: YearCountsV1) {
  if (pending) return '\u00a0';
  if (counts.counted === 0) return 'Nenhum aluno';
  return `${counts.approved} de ${studentsV1(counts.counted)}`;
}

/** Who scope and how many: the class, or the whole school while its classes are read. */
function scopeLineV1(
  scope: string,
  counts: YearCountsV1 | null,
  reading: { classesRead: number; classesTotal: number; waiting: number },
) {
  const parts = [scope];
  if (reading.classesTotal > 1) parts.push(`${reading.classesTotal} turmas`);
  if (counts) parts.push(studentsV1(counts.total));
  if (reading.classesTotal > 1 && reading.waiting > 0)
    parts.push(`lendo ${reading.classesRead} de ${reading.classesTotal}`);
  return parts.join(' · ');
}

/**
 * How the year ended for the classes given (one class, or every class of the school): how many
 * passed, failed, are still open or left, each group with its situations. The approval rate leads,
 * of the students whose year ends approved or failed, the open ones included: it grows by itself as
 * they are decided. Those who left, the assisted and the like are outside it. While the classes are
 * read the card's border is drawn and the numbers change in place; nothing moves.
 */
export function YearSummaryV1({
  heading,
  scope,
  year,
  classIds,
  active = true,
  fresh = false,
  icon: Icon = GraduationCap,
}: Readonly<{
  heading: string;
  /** The mark beside the heading (a cap for the year; the Conselho's own at its end). */
  icon?: typeof GraduationCap;
  /** What the summary covers: a class's code, or "Toda a escola". */
  scope: string;
  year: number;
  classIds: readonly number[];
  active?: boolean;
  /** Nothing read before now is shown (the end of a Conselho). */
  fresh?: boolean;
}>) {
  const titleId = useId();
  const reading = useYearSituationsV1(year, classIds, { active, fresh });
  const pending = reading.counts === null;
  const counts = reading.counts ?? countYearV1([]);
  const loading = reading.waiting > 0;
  return (
    <section className="year-summary" aria-labelledby={titleId} aria-busy={loading}>
      <ReadingTraceV1
        active={loading}
        share={
          reading.classesTotal > 1 ? shareOfV1(reading.classesRead, reading.classesTotal) : null
        }
      />
      <header className="year-summary__head">
        <span className="year-summary__icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <div className="year-summary__title">
          <h3 id={titleId}>{heading}</h3>
          <p>{scopeLineV1(scope, reading.counts, reading)}</p>
        </div>
        <span className="year-summary__year">{year}</span>
      </header>
      <div className="year-summary__body">
        <div className="year-summary__hero">
          <span className="year-summary__label">Aprovação</span>
          <strong className="year-summary__rate">
            {pending || counts.counted === 0
              ? '—'
              : RATE_V1.format(counts.approved / counts.counted)}
          </strong>
          <span className="year-summary__base">{baseLineV1(pending, counts)}</span>
        </div>
        <div className="year-summary__detail">
          <SplitBarV1 counts={counts} />
          <div className="year-summary__groups">
            {counts.groups.map((group) => (
              <GroupV1 key={group.id} group={group} counts={counts} pending={pending} />
            ))}
          </div>
        </div>
      </div>
      {reading.failed > 0 && !loading ? (
        <p className="year-summary__failure" role="alert">
          {reading.classesTotal > 1
            ? 'Nem todas as turmas foram lidas.'
            : 'A turma não pôde ser lida.'}
          <Button size="sm" variant="ghost" onPress={reading.retry}>
            Tentar de novo
          </Button>
        </p>
      ) : null}
    </section>
  );
}
