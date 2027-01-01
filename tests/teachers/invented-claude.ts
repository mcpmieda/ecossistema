import type {
  AssistantActionV1,
  AssistantAnswerV1,
} from '../../shared/teachers/assistant-v1';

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
