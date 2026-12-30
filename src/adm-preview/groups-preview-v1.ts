import {
  GROUPS_READ_OPERATIONS_V1,
  type GroupChangeV1,
  type GroupFlowLogV1,
  type GroupPersonV1,
  type GroupRoleV1,
  type GroupRulePersonV1,
  type GroupRuleV1,
  type GroupViewV1,
} from '../../shared/platform-groups-v1';
import type { LockRequestViewV1 } from '../../shared/platform-lock-v1';
import { previewAskedV1, previewLockV1 } from './lock-preview-v1';

/** Synthetic groups for the local preview of Configurações › Grupos; no real person. */
const people: GroupPersonV1[] = [
  ['Ana Exemplo', 'ana.exemplo@escola.example', 'secretaria', true],
  ['Bruno Fictício', 'bruno.ficticio@escola.example', 'professor', true],
  ['Carla Sintética', 'carla.sintetica@escola.example', 'professor', true],
  ['Davi Modelo', 'davi.modelo@escola.example', 'equipe de apoio', true],
  ['Elisa Teste', 'elisa.teste@escola.example', null, false],
  ['Fábio Amostra', 'fabio.amostra@escola.example', 'professor', true],
].map(([name, email, jobTitle, enabled], index) => ({
  id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
  name: name as string,
  email: email as string,
  jobTitle: jobTitle as string | null,
  enabled: enabled as boolean,
}));

type PreviewGroupV1 = Omit<GroupViewV1, 'memberCount'> & { members: Set<string> };
const roleGroup = (id: string, name: string, role: GroupRoleV1, members: number[]) => ({
  id,
  name,
  description: null,
  mail: null,
  role,
  available: true,
  members: new Set(members.map((index) => people[index]!.id)),
});
const groups: PreviewGroupV1[] = [
  roleGroup('10000000-0000-4000-8000-000000000001', 'GRUPO DA SECRETARIA', 'ADMINISTRADOR', [0]),
  roleGroup('10000000-0000-4000-8000-000000000002', 'PROFESSORES', 'PROFESSOR', [1, 2, 5]),
  roleGroup('10000000-0000-4000-8000-000000000003', 'ALUNOS', 'ALUNO', []),
  roleGroup('10000000-0000-4000-8000-000000000004', 'EQUIPE DE APOIO', 'APOIO', [3, 4]),
  roleGroup('10000000-0000-4000-8000-000000000005', 'VISITANTE', 'VISITANTE', []),
];
const changes: Array<GroupChangeV1> = [];

const rule = (
  id: number,
  cargo: string,
  groupIndex: number | null,
  active = true,
): GroupRuleV1 => ({
  id: String(id),
  cargo,
  cargoKey: cargo.toLowerCase(),
  action: groupIndex === null ? 'IGNORAR' : 'ADICIONAR',
  groupId: groupIndex === null ? null : groups[groupIndex]!.id,
  groupName: groupIndex === null ? null : groups[groupIndex]!.name,
  active,
  note: null,
  reviewedAt: '2026-08-18T20:11:13.000Z',
  reviewedBy: 'Administração sintética',
  etag: `"preview,${id}"`,
});
const rules: GroupRuleV1[] = [
  rule(1, 'aluno', 2),
  rule(2, 'equipe de apoio', 3),
  rule(3, 'professor', 1),
  rule(4, 'secretaria', 0),
  rule(5, 'administrador global', null),
];
const reviewPeople: GroupRulePersonV1[] = [
  {
    name: 'Gabriel Exemplo',
    email: 'gabriel.exemplo@escola.example',
    cargo: null,
    status: 'PENDENTE_CARGO',
    detail: null,
    checkedAt: '2026-11-17T12:00:00.000Z',
  },
  {
    name: 'Helena Fictícia',
    email: 'helena.ficticia@escola.example',
    cargo: 'Bibliotecária',
    status: 'SEM_REGRA',
    detail: null,
    checkedAt: '2026-11-17T12:00:00.000Z',
  },
];
const flowLog: GroupFlowLogV1[] = [
  {
    at: '2026-11-17T12:05:00.000Z',
    name: 'Helena Fictícia',
    email: 'helena.ficticia@escola.example',
    cargo: 'Bibliotecária',
    groupName: null,
    operation: 'SEM_REGRA',
    result: 'AVISO',
    detail: 'Cargo sem regra ativa.',
  },
];
let nextRuleId = 10;

const view = (group: PreviewGroupV1): GroupViewV1 => {
  const { members, ...rest } = group;
  return { ...rest, memberCount: members.size };
};
const ok = (value: object) => ({ contractVersion: 1, state: 'ok', ...value });
const plainV1 = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .trim()
    .toLowerCase();
/** As the flow would: an active rule for the person's job title adds them to this group. */
const byRuleV1 = (person: GroupPersonV1, groupId: string) =>
  person.enabled !== false &&
  person.jobTitle !== null &&
  rules.some(
    (item) =>
      item.active &&
      item.action === 'ADICIONAR' &&
      item.groupId === groupId &&
      item.cargoKey === (person.jobTitle ?? '').trim().toLowerCase(),
  );
const refuse = (state: string) => ({ contractVersion: 1, state });
const record = (change: Omit<GroupChangeV1, 'at' | 'actor'>) =>
  changes.unshift({ ...change, at: new Date().toISOString(), actor: 'Administração sintética' });

type PreviewReplyV1 = { status: number; value: object };
type PreviewRequestV1 = {
  input: Record<string, string | undefined>;
  body: string;
  group: PreviewGroupV1 | undefined;
};
type PreviewRuleCommandV1 = {
  ruleId?: string;
  etag?: string;
  cargo: string;
  action: 'ADICIONAR' | 'IGNORAR';
  groupId?: string;
  active: boolean;
  note?: string;
};

function previewListV1(): PreviewReplyV1 {
  return {
    status: 200,
    value: ok({ operation: 'list', groups: groups.map(view), canDelete: true }),
  };
}

function previewMembersV1({ group }: PreviewRequestV1): PreviewReplyV1 {
  if (!group) return { status: 403, value: refuse('not-allowed') };
  return {
    status: 200,
    value: ok({
      operation: 'members',
      groupId: group.id,
      members: people
        .filter((person) => group.members.has(person.id))
        .map((person) => ({ ...person, byRule: byRuleV1(person, group.id) })),
    }),
  };
}

function previewFindPeopleV1({ input }: PreviewRequestV1): PreviewReplyV1 {
  const text = (input.query ?? '').toLowerCase();
  return {
    status: 200,
    value: ok({
      operation: 'find-people',
      people: people.filter(
        (person) => person.name?.toLowerCase().startsWith(text) || person.email?.startsWith(text),
      ),
    }),
  };
}

function previewHistoryV1({ input }: PreviewRequestV1): PreviewReplyV1 {
  return {
    status: 200,
    value: ok({
      operation: 'history',
      changes: changes.filter((change) => !input.groupId || change.groupId === input.groupId),
    }),
  };
}

function previewAddMemberV1({ input, group }: PreviewRequestV1): PreviewReplyV1 {
  if (!group) return { status: 403, value: refuse('not-allowed') };
  const person = people.find((item) => item.email === input.email?.trim().toLowerCase());
  if (!person) return { status: 404, value: refuse('person-not-found') };
  const result = group.members.has(person.id) ? 'already-member' : 'added';
  group.members.add(person.id);
  record({
    action: 'add-member',
    groupId: group.id,
    groupName: group.name,
    target: person.email,
    outcome: result === 'added' ? 'done' : 'unchanged',
  });
  return { status: 200, value: ok({ operation: 'add-member', result, person }) };
}

function previewRemoveMemberV1({ input, group }: PreviewRequestV1): PreviewReplyV1 {
  if (!group) return { status: 403, value: refuse('not-allowed') };
  if (group.role === 'ADMINISTRADOR' && input.personId === people[0]!.id)
    return { status: 409, value: refuse('self-removal') };
  const result = group.members.delete(input.personId ?? '') ? 'removed' : 'not-member';
  record({
    action: 'remove-member',
    groupId: group.id,
    groupName: group.name,
    target: people.find((item) => item.id === input.personId)?.email ?? null,
    outcome: result === 'removed' ? 'done' : 'unchanged',
  });
  return { status: 200, value: ok({ operation: 'remove-member', result }) };
}

function previewCreateGroupV1({ input }: PreviewRequestV1): PreviewReplyV1 {
  const name = (input.name ?? '').trim();
  if (groups.some((item) => plainV1(item.name) === plainV1(name)))
    return { status: 409, value: refuse('name-taken') };
  const created: PreviewGroupV1 = {
    id: `20000000-0000-4000-8000-${String(groups.length).padStart(12, '0')}`,
    name,
    description: input.description ?? null,
    mail: null,
    role: null,
    available: true,
    members: new Set(),
  };
  groups.push(created);
  record({
    action: 'create-group',
    groupId: created.id,
    groupName: name,
    target: null,
    outcome: 'done',
  });
  return { status: 200, value: ok({ operation: 'create-group', group: view(created) }) };
}

function previewRulesV1(): PreviewReplyV1 {
  return {
    status: 200,
    value: ok({ operation: 'rules', rules, people: reviewPeople, log: flowLog }),
  };
}

/** The rule as the preview keeps it once saved. */
function previewRuleV1(
  command: PreviewRuleCommandV1,
  cargoKey: string,
  target: PreviewGroupV1 | undefined,
): GroupRuleV1 {
  return {
    id: command.ruleId ?? String(nextRuleId++),
    cargo: command.cargo.trim(),
    cargoKey,
    action: command.action,
    groupId: command.action === 'ADICIONAR' ? (target?.id ?? null) : null,
    groupName: command.action === 'ADICIONAR' ? (target?.name ?? null) : null,
    active: command.active,
    note: command.note ?? null,
    reviewedAt: new Date().toISOString(),
    reviewedBy: 'Administração sintética',
    etag: `"preview,${Date.now()}"`,
  };
}

function previewSaveRuleV1({ body }: PreviewRequestV1): PreviewReplyV1 {
  const command = JSON.parse(body) as PreviewRuleCommandV1;
  const cargoKey = command.cargo.trim().toLowerCase();
  if (command.action === 'ADICIONAR' && !command.groupId)
    return { status: 400, value: refuse('invalid-request') };
  const existing = rules.find((item) => item.id === command.ruleId);
  if (command.ruleId && !existing) return { status: 404, value: refuse('rule-not-found') };
  if (existing && command.etag && existing.etag !== command.etag)
    return { status: 409, value: refuse('rule-changed') };
  const target = groups.find((item) => item.id === command.groupId);
  if (command.action === 'ADICIONAR' && !target)
    return { status: 403, value: refuse('not-allowed') };
  if (
    command.active &&
    rules.some((item) => item.active && item.cargoKey === cargoKey && item.id !== command.ruleId)
  )
    return { status: 409, value: refuse('rule-duplicate') };
  const saved = previewRuleV1(command, cargoKey, target);
  record({
    action: 'save-rule',
    groupId: saved.groupId,
    groupName: saved.groupName,
    target: cargoKey,
    outcome: 'done',
  });
  const index = rules.findIndex((item) => item.id === saved.id);
  if (index >= 0) rules[index] = saved;
  else rules.push(saved);
  rules.sort((left, right) => left.cargoKey.localeCompare(right.cargoKey, 'pt-BR'));
  return { status: 200, value: ok({ operation: 'save-rule', rule: saved }) };
}

function previewDeleteRuleV1({ input }: PreviewRequestV1): PreviewReplyV1 {
  const index = rules.findIndex((item) => item.id === input.ruleId);
  if (index < 0) return { status: 404, value: refuse('rule-not-found') };
  const [removed] = rules.splice(index, 1);
  record({
    action: 'delete-rule',
    groupId: removed!.groupId,
    groupName: removed!.groupName,
    target: removed!.cargoKey,
    outcome: 'done',
  });
  return { status: 200, value: ok({ operation: 'delete-rule' }) };
}

function previewDeleteStartV1({ input, group }: PreviewRequestV1): PreviewReplyV1 {
  if (!group || group.role) return { status: 403, value: refuse('delete-not-allowed') };
  if ((input.confirmName ?? '').trim() !== group.name)
    return { status: 400, value: refuse('name-mismatch') };
  if (rules.some((item) => item.active && item.groupId === group.id))
    return { status: 409, value: refuse('group-has-rules') };
  // The preview has no Microsoft sign-in: the group goes at once and the page comes back as
  // it would from Microsoft.
  groups.splice(groups.indexOf(group), 1);
  record({
    action: 'delete-group',
    groupId: group.id,
    groupName: group.name,
    target: null,
    outcome: 'done',
  });
  return {
    status: 200,
    value: ok({ operation: 'delete-start', authorizeUrl: '#/configuracoes?grupos=excluido' }),
  };
}

// A Map, not an object: an inherited name such as "toString" is not an operation.
const PREVIEW_OPERATIONS_V1 = new Map<string, (request: PreviewRequestV1) => PreviewReplyV1>([
  ['list', previewListV1],
  ['members', previewMembersV1],
  ['find-people', previewFindPeopleV1],
  ['history', previewHistoryV1],
  ['add-member', previewAddMemberV1],
  ['remove-member', previewRemoveMemberV1],
  ['create-group', previewCreateGroupV1],
  ['rules', previewRulesV1],
  ['save-rule', previewSaveRuleV1],
  ['delete-rule', previewDeleteRuleV1],
  ['delete-start', previewDeleteStartV1],
]);

/** What waits for a second person: whoever goes to the Secretaria, by hand or by the job title. */
function heldV1({ input, body, group }: PreviewRequestV1) {
  const held = (change: LockRequestViewV1['change'], subject: string) => ({
    change,
    subject,
    detail: null,
    run: () => previewGroupsV1(body, true),
  });
  if (group?.role !== 'ADMINISTRADOR') return null;
  if (input.operation === 'add-member') {
    const person = people.find((item) => item.email === input.email?.trim().toLowerCase());
    return person ? held('add-member', `${person.name} (${person.email})`) : null;
  }
  const command = JSON.parse(body) as PreviewRuleCommandV1;
  return input.operation === 'save-rule' && command.active && command.action === 'ADICIONAR'
    ? held('save-rule', `“${command.cargo.trim()}”`)
    : null;
}

/** The answer of POST /api/platform/groups in the preview, with its status. */
export function previewGroupsV1(body: string, approved = false): PreviewReplyV1 {
  const input = JSON.parse(body) as PreviewRequestV1['input'];
  const group = groups.find((item) => item.id === input.groupId);
  const operation = PREVIEW_OPERATIONS_V1.get(input.operation ?? '');
  if (!operation) return { status: 400, value: refuse('invalid-request') };
  const request = { input, body, group };
  const isRead = (GROUPS_READ_OPERATIONS_V1 as readonly string[]).includes(input.operation ?? '');
  const stopped = approved || isRead ? null : previewLockV1(null, heldV1(request));
  return stopped ?? operation(request);
}

previewAskedV1({
  change: 'add-member',
  subject: `${people[2]!.name} (${people[2]!.email})`,
  detail: null,
  run: () =>
    previewGroupsV1(
      JSON.stringify({ operation: 'add-member', groupId: groups[0]!.id, email: people[2]!.email }),
      true,
    ),
});
