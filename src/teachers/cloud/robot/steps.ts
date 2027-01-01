import {
  CLOUD_ROUNDS_V1,
  type CloudItemV1,
  type CloudOrderV1,
  type CloudReadV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import type { FilesAnswer } from './hand';

/*
 * What a request becomes: steps, done one after the other. What only shows, and what is simple, sure and may be
 * undone, is done at once; the others are told together and wait for one yes. What goes wrong stops it there, and
 * the teacher is told how far it went.
 */
/** Something of the list, and the folder it is in. */
export type Thing = {
  readonly item: CloudItemV1;
  readonly from: CloudTrailV1;
  readonly way?: string;
};
/** What there was on the page when a step was thought of: its numbers are of this list. */
export type Seen = {
  /** Null where there is no folder: the bin and what was shared. */
  readonly trail: CloudTrailV1 | null;
  readonly where: readonly string[];
  readonly things: readonly Thing[];
};
/** `undone`: what is told once it is undone, as in "a pasta Provas saiu". */
export type Done = {
  readonly line: string;
  readonly undo?: () => Promise<unknown>;
  readonly undone?: string;
  /** It was not needed: there is nothing to go back on. */
  readonly isNothing?: boolean;
};
/** What came of going back, and whether anything went. */
export type Undone = { readonly line: string; readonly isBack: boolean };
export type Step =
  /** Tells why not, or asks for more: the request ends there. */
  | {
      readonly kind: 'stop';
      readonly line: string;
      readonly ways?: readonly Way[];
      readonly isFailed?: boolean;
    }
  /** Nothing changes. `isSeen`: the page shows it by itself. */
  | { readonly kind: 'told'; readonly line: string; readonly isSeen?: boolean }
  | {
      readonly kind: 'change';
      /** What it does, as in "Mover Provas para 2027". */
      readonly line: string;
      /** What is asked after it. */
      readonly question?: string;
      readonly yes: string;
      /** Whether it waits for a yes. */
      readonly asks: boolean;
      readonly work: () => Promise<Done>;
      /** Puts back what was shown before the yes that did not come. */
      readonly onNo?: () => void;
    };
type Way = { readonly label: string; readonly act: () => Promise<FilesAnswer> };
export type Queued = {
  readonly order: CloudOrderV1;
  readonly seen: Seen;
  /** It is the only file that is changed: it opens, and the change is seen in it. */
  readonly isOnly?: boolean;
};
/** What Claude said to do next. */
export type Round = {
  readonly queue: readonly Queued[];
  readonly more: boolean;
  readonly cost: number;
};
export type Tools = {
  readonly stepOf: (
    queued: Queued,
    read: readonly CloudReadV1[],
    /** After it Claude is asked to go on. */
    goesOn: boolean,
  ) => Promise<Step>;
  /** Asks Claude to go on, with what was already done and, when it asked for it, what is in some files. */
  readonly goOn: (
    done: readonly string[],
    read: readonly CloudReadV1[],
  ) => Promise<Round | { readonly line: string; readonly cost: number }>;
  readonly read: (queued: Queued) => Promise<readonly CloudReadV1[]>;
  /** The teacher does not want the rest. */
  readonly isStopped: () => boolean;
  /** What is being done now, while the teacher waits. */
  readonly onStep: (line: string) => void;
  readonly whyOf: (cause: unknown) => string;
  /** What is on the page is not what there is any more. */
  readonly onChanged: () => void;
  /** Something changed, and how to go back on all of it; gives how the teacher does it. */
  readonly onDone: (undo: () => Promise<Undone>) => NonNullable<FilesAnswer['undo']>;
};
export type Plan = {
  queue: Queued[];
  more: boolean;
  by: FilesAnswer['by'];
  cost: number;
  /** What Claude already had of what is in the files, when it said all this. */
  read?: readonly CloudReadV1[];
};

const CHANGES: ReadonlySet<CloudOrderV1['do']> = new Set([
  'folder',
  'name',
  'move',
  'copy',
  'save-as',
  'drop',
  'give',
  'send',
  'write',
  'make',
  'restore',
]);
type Change = Extract<Step, { kind: 'change' }>;
const small = (line: string) => line.charAt(0).toLocaleLowerCase('pt-BR') + line.slice(1);
/** "Uma coisa; outra; e mais uma". */
const joined = (lines: readonly string[]) =>
  lines.length < 2 ? lines.join('') : `${lines.slice(0, -1).join('; ')}; e ${lines.at(-1)}`;
/** "Mover a prova para Provas; e criar a pasta 8B": what will be done, of which only the first has a capital. */
const together = ([first, ...others]: readonly string[]) => joined([first!, ...others.map(small)]);

export async function runSteps(plan: Plan, tools: Tools): Promise<FilesAnswer> {
  const told: string[] = [];
  /** For Claude to know how far it went: also what the page shows by itself. */
  const done: string[] = [];
  /** What was done, the last one at the end: also what there is no way back from. */
  const past: Done[] = [];
  let { read = [] } = plan;
  let rounds = 0;
  let isSeen = false;

  /** From the last one on. What could not be undone now is still there to be tried again. */
  const undoAll = async (): Promise<Undone> => {
    const lines: string[] = [];
    const left: string[] = [];
    for (let last = past.at(-1); last; last = past.at(-1)) {
      await last.undo?.();
      if (last.undo) lines.push(last.undone ?? 'voltou ao que era');
      else left.push(last.line.replace(/\.$/u, ''));
      past.pop();
    }
    goesBack = null;
    const said = [
      lines.length && `Desfiz: ${joined(lines)}.`,
      left.length && `Isto não dá para desfazer: ${left.join('; ')}.`,
    ];
    return { line: said.filter(Boolean).join(' '), isBack: lines.length > 0 };
  };
  /** How the teacher goes back, from the first thing that is done: also while a question waits. */
  let goesBack: NonNullable<FilesAnswer['undo']> | null = null;
  const ended = (more: Partial<FilesAnswer> & { line?: string } = {}): FilesAnswer => {
    const { line = '', ...rest } = more;
    const said = [...told, line].filter(Boolean).join(' ');
    const { by, cost } = plan;
    return { line: said || 'Pronto.', by, cost, ...(isSeen && !said && { isSeen }), ...rest };
  };
  const finish = (more: Parameters<typeof ended>[0] = {}): FilesAnswer =>
    ended({ ...more, ...(goesBack && past.some(({ undo }) => undo) && { undo: goesBack }) });
  /** What did not go on, and how far it went. */
  const stopped = (why: string, at?: string): FilesAnswer => {
    if (!told.length) return ended({ line: why, isFailed: true });
    return finish({ line: at ? `Parei em ${small(at)}: ${small(why)}` : why });
  };
  async function works({ line, work }: Change): Promise<FilesAnswer | null> {
    try {
      tools.onStep(line);
      const now = await work();
      tools.onChanged();
      told.push(now.line);
      done.push(now.line);
      if (!now.isNothing) {
        past.push(now);
        goesBack ??= tools.onDone(undoAll);
      }
      return null;
    } catch (cause) {
      return stopped(tools.whyOf(cause), line);
    }
  }
  /** One question for this step and the ones after it that change something too. */
  async function asks(first: Change): Promise<FilesAnswer> {
    const all = [first];
    while (plan.queue.length && CHANGES.has(plan.queue[0]!.order.do)) {
      const step = await tools.stepOf(plan.queue[0]!, read, false);
      if (step.kind !== 'change') break;
      plan.queue.shift();
      all.push(step);
    }
    const question = (all.length === 1 && first.question) || 'Posso?';
    const line = `${together(all.map((one) => one.line))}. ${question}`;
    const before = told.splice(0);
    const way = async (work: () => Promise<FilesAnswer>) => {
      plan.cost = 0;
      plan.by = 'page';
      return work();
    };
    return ended({
      line: [...before, line].join(' '),
      ways: [
        {
          label: all.length === 1 ? first.yes : 'Sim, pode fazer',
          act: () =>
            way(async () => {
              for (const step of all) {
                const failed = await works(step);
                if (failed) return failed;
              }
              return goes();
            }),
        },
        {
          label: 'Não',
          act: () =>
            way(async () => {
              for (const step of all) step.onNo?.();
              return finish({ line: before.length ? 'O resto fica como está.' : 'Nada mudou.' });
            }),
        },
      ],
    });
  }
  /** What Claude says to do from here, before what was already to come. */
  async function goesOn(): Promise<FilesAnswer | null> {
    if (rounds >= CLOUD_ROUNDS_V1) return stopped('É muita coisa de uma vez. Diga o que falta.');
    rounds += 1;
    const next = await tools.goOn(done, read);
    plan.cost += next.cost;
    plan.by = 'claude';
    if ('line' in next) return stopped(next.line);
    plan.queue.unshift(...next.queue);
    plan.more ||= next.more;
    return null;
  }
  async function goes(): Promise<FilesAnswer> {
    while (plan.queue.length || plan.more) {
      if (tools.isStopped()) return finish({ line: 'Parei aqui.' });
      const queued = plan.queue.shift();
      if (!queued) {
        plan.more = false;
        read = [];
        const failed = await goesOn();
        if (failed) return failed;
        continue;
      }
      if (queued.order.do === 'read') {
        try {
          tools.onStep('Lendo o arquivo');
          read = await tools.read(queued);
        } catch (cause) {
          return stopped(tools.whyOf(cause));
        }
        const failed = await goesOn();
        if (failed) return failed;
        continue;
      }
      let step: Step;
      try {
        step = await tools.stepOf(queued, read, plan.more);
      } catch (cause) {
        return stopped(tools.whyOf(cause));
      }
      if (step.kind === 'stop') {
        const { kind: _, line, isFailed, ...more } = step;
        if (isFailed) return stopped(line);
        return finish({ line, ...more });
      }
      if (step.kind === 'told') {
        if (step.isSeen) isSeen = true;
        else told.push(step.line);
        done.push(step.line);
        continue;
      }
      if (step.asks) return asks(step);
      const failed = await works(step);
      if (failed) return failed;
    }
    return finish();
  }
  return goes();
}
