import { useCallback, useEffect, useState } from 'react';
import { Button, Disclosure } from '@heroui/react';
import { Check, Copy, GraduationCap, RotateCcw, Wrench } from 'lucide-react';
import type { CaseGroupV1, CaseV1 } from '../../../shared/teachers/improve-v1';
import { DeskCardV1, DeskChoiceV1, DeskValueV1 } from '../../shared/ui/desk-v1';
import { askerOf } from './asked';
import { FreeWeeks } from './free-weeks';
import { howMuch, linesOf, REASONS, titleOf, toldToAi, wayOf } from './case-told';
import { askLines, usePanel } from './panel-data';
import { PagedLines, when } from './parts';

/** As many groups as come at first, and with each "Mostrar mais". */
const PAGE = 8;
const LISTS = [
  { id: 'open', label: 'A melhorar' },
  { id: 'solved', label: 'Resolvidos' },
] as const;
type List = (typeof LISTS)[number]['id'];
const listOf = ({ solvedAt, isBack }: CaseGroupV1): List =>
  solvedAt === null || isBack ? 'open' : 'solved';

/** One of the requests, with what there was around it. */
function Portrait({ one }: Readonly<{ one: CaseV1 }>) {
  const { panel } = usePanel();
  return (
    <li>
      <header>
        <small>{[wayOf(one), askerOf(panel, one.oid)].join(' · ')}</small>
        <time dateTime={one.at}>{when(one.at)}</time>
      </header>
      <strong>{one.words.text}</strong>
      <p>{one.words.said}</p>
      <dl>
        {linesOf(one).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
/** What was copied, and how many words were left out of it for they may be of somebody. */
function copiedLine(hidden: number | null): string {
  if (hidden === null) return '';
  if (!hidden) return 'Copiado, sem nomes.';
  return hidden === 1
    ? 'Copiado. 1 palavra que parecia nome saiu.'
    : `Copiado. ${hidden} palavras que pareciam nome saíram.`;
}
function Group({
  group,
  onTeach,
  onSolve,
}: Readonly<{
  group: CaseGroupV1;
  onTeach: (start: string) => void;
  onSolve: (isSolved: boolean) => void;
}>) {
  const { busy } = usePanel();
  const [isOpen, setOpen] = useState(false);
  const [hidden, setHidden] = useState<number | null>(null);
  const [label, tone] = REASONS[group.reason];
  const isSolved = listOf(group) === 'solved';
  const copy = () => {
    const told = toldToAi(group);
    void navigator.clipboard
      .writeText(told.text)
      .then(() => setHidden(told.hidden))
      .catch(() => undefined);
  };
  return (
    <Disclosure className="tpanel-case" isExpanded={isOpen} onExpandedChange={setOpen}>
      <Disclosure.Heading>
        <Disclosure.Trigger>
          <span>
            <span>
              <DeskValueV1 tone={tone}>{label}</DeskValueV1>
              {group.isBack ? <DeskValueV1 tone="danger">Voltou</DeskValueV1> : null}
            </span>
            <strong>{titleOf(group)}</strong>
            <small>{howMuch(group)}</small>
          </span>
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Content>
        {isOpen ? (
          <Disclosure.Body>
            <div className="tpanel-case-acts">
              <Button size="sm" variant="secondary" onPress={copy}>
                <Copy size={14} aria-hidden="true" />
                Copiar para a IA
              </Button>
              {group.reason === 'unknown' ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => onTeach(`${titleOf(group)} é `)}
                >
                  <GraduationCap size={14} aria-hidden="true" />
                  Ensinar ao robô
                </Button>
              ) : null}
              <Button
                size="sm"
                variant={isSolved ? 'secondary' : 'primary'}
                isDisabled={busy}
                onPress={() => onSolve(!isSolved)}
              >
                {isSolved ? (
                  <RotateCcw size={14} aria-hidden="true" />
                ) : (
                  <Check size={14} aria-hidden="true" />
                )}
                {isSolved ? 'Reabrir' : 'Resolvido'}
              </Button>
              <small aria-live="polite">{copiedLine(hidden)}</small>
            </div>
            <ul className="tpanel-asked">
              {group.cases.map((one) => (
                <Portrait key={one.id} one={one} />
              ))}
            </ul>
          </Disclosure.Body>
        ) : null}
      </Disclosure.Content>
    </Disclosure>
  );
}

/** What to make better in the robot: what was asked of it and did not go well, the same ones together. */
export function Improve({ onTeach }: Readonly<{ onTeach: (start: string) => void }>) {
  const { panel, change } = usePanel();
  const { year } = panel;
  const [groups, setGroups] = useState<readonly CaseGroupV1[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [list, setList] = useState<List>('open');
  const [many, setMany] = useState(PAGE);
  const read = useCallback(async () => {
    setFailed(false);
    await askLines<CaseGroupV1>(year, { melhorar: '1' })
      .then(setGroups)
      .catch(() => setFailed(true));
  }, [year]);
  useEffect(() => void read(), [read]);
  const ofList = (id: List) => groups?.filter((group) => listOf(group) === id);
  const shown = ofList(list);
  const solve = async ({ ids }: CaseGroupV1, isSolved: boolean) => {
    if (!(await change({ operation: 'solved', ids, isSolved }))) return;
    const solvedAt = isSolved ? new Date().toISOString() : null;
    setGroups(
      (all) =>
        all?.map((one) => (one.ids === ids ? { ...one, solvedAt, isBack: false } : one)) ?? null,
    );
  };
  return (
    <DeskCardV1
      icon={Wrench}
      title="O que melhorar"
      count={ofList('open')?.length}
      reading={!groups && !failed}
    >
      <FreeWeeks weeks={panel.assistant.weeks} />
      <DeskChoiceV1<List>
        label="O que melhorar"
        items={LISTS}
        value={list}
        onChange={(next) => {
          setList(next);
          setMany(PAGE);
        }}
      />
      <PagedLines
        pages={{
          lines: shown?.slice(0, many) ?? null,
          failed,
          more: (shown?.length ?? 0) > many,
          next: () => (failed ? void read() : setMany(many + PAGE)),
        }}
        icon={Wrench}
        empty={list === 'open' ? 'Nada a melhorar agora.' : 'Nada resolvido ainda.'}
        failed="Não foi possível ler os pedidos."
      >
        {(lines) => (
          <div className="tpanel-cases">
            {lines.map((group) => (
              <Group
                key={group.ids[0]}
                group={group}
                onTeach={onTeach}
                onSolve={(isSolved) => void solve(group, isSolved)}
              />
            ))}
          </div>
        )}
      </PagedLines>
    </DeskCardV1>
  );
}
