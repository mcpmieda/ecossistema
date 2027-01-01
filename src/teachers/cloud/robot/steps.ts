import {
  CLOUD_ROUNDS_V1,
  type CloudItemV1,
  type CloudOrderV1,
  type CloudReadV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import type { FilesAnswer } from './hand';
import { withoutEnd } from './ways';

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

/** One request being done: what was already done of it, and what is still to come. */
class Run {
  private readonly told: string[] = [];
  /** For Claude to know how far it went: also what the page shows by itself. */
  private readonly done: string[] = [];
  /** What was done, the last one at the end: also what there is no way back from. */
  private readonly past: Done[] = [];
  private read: readonly CloudReadV1[];
  private rounds = 0;
  private isSeen = false;
  /** How the teacher goes back, from the first thing that is done: also while a question waits. */
  private goesBack: NonNullable<FilesAnswer['undo']> | null = null;

  constructor(
    private readonly plan: Plan,
    private readonly tools: Tools,
  ) {
    this.read = plan.read ?? [];
  }

  async goes(): Promise<FilesAnswer> {
    const { plan, tools } = this;
    while (plan.queue.length || plan.more) {
      if (tools.isStopped()) return this.finish({ line: 'Parei aqui.' });
      const ended = await this.goesOne(plan.queue.shift()).catch((cause: unknown) =>
        this.stopped(tools.whyOf(cause)),
      );
      if (ended) return ended;
    }
    return this.finish();
  }
  /** One step, or Claude again when there is none left; what there is to tell when the request ends there. */
  private async goesOne(queued: Queued | undefined): Promise<FilesAnswer | null> {
    if (!queued) {
      this.plan.more = false;
      this.read = [];
      return this.goesOn();
    }
    if (queued.order.do === 'read') {
      this.tools.onStep('Lendo o arquivo');
      this.read = await this.tools.read(queued);
      return this.goesOn();
    }
    const step = await this.tools.stepOf(queued, this.read, this.plan.more);
    if (step.kind === 'change') return step.asks ? this.asks(step) : this.works(step);
    if (step.kind === 'stop') {
      const { kind: _, line, isFailed, ...more } = step;
      return isFailed ? this.stopped(line) : this.finish({ line, ...more });
    }
    if (step.isSeen) this.isSeen = true;
    else this.told.push(step.line);
    this.done.push(step.line);
    return null;
  }
  /** What Claude says to do from here, before what was already to come. */
  private async goesOn(): Promise<FilesAnswer | null> {
    const { plan } = this;
    if (this.rounds >= CLOUD_ROUNDS_V1)
      return this.stopped('É muita coisa de uma vez. Diga o que falta.');
    this.rounds += 1;
    const next = await this.tools.goOn(this.done, this.read);
    plan.cost += next.cost;
    plan.by = 'claude';
    if ('line' in next) return this.stopped(next.line);
    plan.queue.unshift(...next.queue);
    plan.more ||= next.more;
    return null;
  }
  private async works({ line, work }: Change): Promise<FilesAnswer | null> {
    const { tools } = this;
    try {
      tools.onStep(line);
      const now = await work();
      tools.onChanged();
      this.told.push(now.line);
      this.done.push(now.line);
      if (now.isNothing) return null;
      this.past.push(now);
      this.goesBack ??= tools.onDone(() => this.undoes());
      return null;
    } catch (cause) {
      return this.stopped(tools.whyOf(cause), line);
    }
  }
  /** One question for this step and the ones after it that change something too. */
  private async asks(first: Change): Promise<FilesAnswer> {
    const { queue } = this.plan;
    const all = [first];
    while (queue.length && CHANGES.has(queue[0]!.order.do)) {
      const step = await this.tools.stepOf(queue[0]!, this.read, false);
      if (step.kind !== 'change') break;
      queue.shift();
      all.push(step);
    }
    const isOne = all.length === 1;
    const question = (isOne && first.question) || 'Posso?';
    const before = this.told.splice(0);
    const line = [...before, `${together(all.map((one) => one.line))}. ${question}`].join(' ');
    const no = before.length ? 'O resto fica como está.' : 'Nada mudou.';
    return this.ended({
      line,
      ways: [
        { label: isOne ? first.yes : 'Sim, pode fazer', act: () => this.answered(all, true, no) },
        { label: 'Não', act: () => this.answered(all, false, no) },
      ],
    });
  }
  private async answered(all: readonly Change[], isYes: boolean, no: string): Promise<FilesAnswer> {
    // What was spent to understand it was told with the question.
    this.plan.cost = 0;
    this.plan.by = 'page';
    if (!isYes) {
      for (const step of all) step.onNo?.();
      return this.finish({ line: no });
    }
    for (const step of all) {
      const failed = await this.works(step);
      if (failed) return failed;
    }
    return this.goes();
  }

  /** From the last one on. What could not be undone now is still there to be tried again. */
  private async undoes(): Promise<Undone> {
    const lines: string[] = [];
    const left: string[] = [];
    for (let last = this.past.at(-1); last; last = this.past.at(-1)) {
      await last.undo?.();
      if (last.undo) lines.push(last.undone ?? 'voltou ao que era');
      else left.push(withoutEnd(last.line, '.'));
      this.past.pop();
    }
    this.goesBack = null;
    const said = [
      lines.length && `Desfiz: ${joined(lines)}.`,
      left.length && `Isto não dá para desfazer: ${left.join('; ')}.`,
    ];
    return { line: said.filter(Boolean).join(' '), isBack: lines.length > 0 };
  }
  private ended({ line = '', ...more }: Partial<FilesAnswer> = {}): FilesAnswer {
    const said = [...this.told, line].filter(Boolean).join(' ');
    const { by, cost } = this.plan;
    const isSeen = this.isSeen && !said;
    const done = this.goesBack;
    return {
      line: said || 'Pronto.',
      by,
      cost,
      ...(isSeen && { isSeen }),
      ...(done && { done }),
      ...more,
    };
  }
  private finish(more: Partial<FilesAnswer> = {}): FilesAnswer {
    const undo = this.past.some((one) => one.undo) ? this.goesBack : null;
    return this.ended({ ...more, ...(undo && { undo }) });
  }
  /** What did not go on, and how far it went. */
  private stopped(why: string, at?: string): FilesAnswer {
    if (!this.told.length) return this.ended({ line: why, isFailed: true });
    return this.finish({ line: at ? `Parei em ${small(at)}: ${small(why)}` : why });
  }
}
export const runSteps = (plan: Plan, tools: Tools): Promise<FilesAnswer> =>
  new Run(plan, tools).goes();
