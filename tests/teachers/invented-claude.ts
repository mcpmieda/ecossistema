import type { AssistantActionV1, AssistantAnswerV1 } from '../../shared/teachers/assistant-v1';
import type { FilesHand } from '../../src/teachers/cloud/robot/hand';

/** What comes back from the school once Claude said what to do next or, with a `say`, its last words. Without `ends` it
 * wants to see what came of it. */
export const claudeSays = (
  action: AssistantActionV1,
  { ends = action.do !== 'study' && action.do !== 'look', cost = 1, line = '' } = {},
): Extract<AssistantAnswerV1, { state: 'read' }> => ({
  state: 'read',
  calls: action.do === 'say' ? [] : [{ id: `call-${action.do}`, action, ends, line }],
  line: action.do === 'say' ? action.line : '',
  thread: 'assinada',
  left: { many: 40, until: 'day', ending: false },
  cost,
});
/** A hand on the files that knows only what it is given. */
export const inventedHand = (own: Partial<FilesHand> = {}): FilesHand => ({
  ask: async () => null,
  does: async () => ({ line: '', told: '', read: [], by: 'claude', cost: 0 }),
  ends: async () => null,
  told: () => [],
  isOfFiles: () => true,
  mayBeOfFiles: () => true,
  isAtOnce: () => false,
  hasOpen: () => false,
  notice: () => null,
  review: () => null,
  folder: () => null,
  drop: () => undefined,
  ...own,
});
