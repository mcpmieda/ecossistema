import { enforceSchoolAccessV1 } from './school-access-v1';
import { z } from 'zod';
import { sha256HexV1 } from '../../../shared/sha256-hex-v1';
import {
  adminCommandV1,
  type AdminCommandV1,
  type AuditDetailV1,
} from '../../../shared/student-portal-contracts/admin-v1';
import {
  policyScopeV1,
  shiftV1,
  versionV1,
  type PolicyScopeV1,
  type ShiftV1,
} from '../../../shared/student-portal-contracts/core-v1';
import {
  completeStoredPolicyValueV1,
  effectiveSettingsV1,
  OPTIONAL_STORED_POLICY_DEFAULTS_V1,
  POLICY_FIELDS_V1,
  policyScopeKeyV1,
  settingsValueV1,
  type EffectiveSettingsV1,
} from '../../../shared/student-portal-contracts/policy-v1';
import type {
  EffectivePolicyPortV1,
  PortalTransactionV1,
} from '../../../shared/student-portal-contracts/ports-v1';
import {
  portalStoreV1,
  receiptExpiresAtV1,
  replayReceiptV1,
  type StudentPortalPostgresQueryV1,
  type StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { accessPlanOfV1 } from '../../../shared/student-portal-contracts/access-schedule-v1';
import { normalizeCalendarV1 } from './calendar-v1';

const FIELDS = POLICY_FIELDS_V1;
type Field = (typeof FIELDS)[number];
/** Options added after the first school seed: an absent school row reads as its default. */
const OPTIONAL_SCHOOL_FIELDS: ReadonlySet<Field> = new Set(
  Object.keys(OPTIONAL_STORED_POLICY_DEFAULTS_V1) as Field[],
);
const REQUIRED_SCHOOL_FIELD_COUNT = FIELDS.length - OPTIONAL_SCHOOL_FIELDS.size;
export const schoolFieldCountValidV1 = (count: number) =>
  count >= REQUIRED_SCHOOL_FIELD_COUNT && count <= FIELDS.length;
const schoolValueV1 = (school: readonly StoredRowV1[]) =>
  completeStoredPolicyValueV1(
    Object.fromEntries(school.map((row) => [row.field_key, row.value_json])),
  );
const schoolOfV1 = ({ academicYear }: Pick<PolicyScopeV1, 'academicYear'>) =>
  ({ kind: 'school', academicYear }) as const;
const storedRow = z.object({
  scope_key: z.string(),
  field_key: z.enum(FIELDS),
  value_json: z.unknown(),
  source_scope_json: policyScopeV1,
  version: versionV1,
});
type StoredRowV1 = z.infer<typeof storedRow>;
// Built once: a schema created for each target costs more than the validation it performs.
const storedRowsV1 = z.array(storedRow);
const targetClassIdV1 = z.number().int().positive();
const accountVersionV1 = z.coerce.number().int().safe().nonnegative();

function normalizedScope(input: PolicyScopeV1): PolicyScopeV1 {
  const scope = policyScopeV1.parse(input);
  return scope.kind === 'account' ? { ...scope, accountId: scope.accountId.toLowerCase() } : scope;
}

function canonical(input: unknown): string {
  if (Array.isArray(input)) return `[${input.map(canonical).join(',')}]`;
  if (input !== null && typeof input === 'object') {
    const entries = Object.entries(input)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([field, value]) => JSON.stringify(field) + ':' + canonical(value))
      .join(',');
    return '{' + entries + '}';
  }
  return JSON.stringify(input);
}

const hash = (input: unknown) => sha256HexV1(canonical(input));

async function writeField(
  tx: StudentPortalPostgresQueryV1,
  scope: PolicyScopeV1,
  field: Field,
  value: unknown,
  version: number,
) {
  await tx.unsafe(
    `INSERT INTO student_portal.setting
    (scope_key,field_key,scope_kind,academic_year,class_id,account_id,value_json,source_scope_json,version)
    VALUES ($1,$2,$3,$4,$5,$6::uuid,$7::text::jsonb,$8::text::jsonb,$9)
    ON CONFLICT (scope_key,field_key) DO UPDATE SET value_json=EXCLUDED.value_json,
      source_scope_json=EXCLUDED.source_scope_json,version=EXCLUDED.version,updated_at=statement_timestamp()`,
    [
      policyScopeKeyV1(scope),
      field,
      scope.kind,
      scope.academicYear,
      scope.kind === 'class' ? scope.classId : null,
      scope.kind === 'account' ? scope.accountId : null,
      JSON.stringify(value),
      JSON.stringify(scope),
      version,
    ],
  );
}

function immediateCalendarChange(previous: unknown, next: unknown, now: number): boolean {
  const before = normalizeCalendarV1(previous);
  const after = normalizeCalendarV1(next);
  const past = (value: string | null) => value !== null && Date.parse(value) <= now;
  // A blank date is not "later": a blank release opens with the term and a blank start falls
  // back to an earlier date, so adding or clearing one can change what students see right away.
  const settled = (value: string | null) => value === null || past(value);
  const changedDate = (left: string | null, right: string | null) =>
    left !== right && (settled(left) || settled(right));
  const dates = [
    'enrollmentStartsAt',
    'yearStartsAt',
    't1EndsAt',
    't2StartsAt',
    't2EndsAt',
    't3StartsAt',
    't3EndsAt',
    'recoveriesStartAt',
    'yearEndsAt',
    'finalDisclosureAt',
    'accessStartsAt',
    'accessEndsAt',
    'finalDisclosureEndsAt',
  ] as const;
  if (dates.some((field) => changedDate(before[field] ?? null, after[field] ?? null))) return true;
  // Agendas (Aba Notas) can change what students see right away: any change is immediate.
  if (canonical(before.finalAgenda ?? null) !== canonical(after.finalAgenda ?? null)) return true;
  if ((before.finalWithT3 ?? false) !== (after.finalWithT3 ?? false)) return true;
  const left = before.disclosure;
  const right = after.disclosure;
  if (left.mode !== right.mode) return true;
  if (left.mode === 'agenda' || right.mode === 'agenda')
    return canonical(left) !== canonical(right);
  if (left.mode === 'single' && right.mode === 'single') {
    return (
      changedDate(left.at, right.at) ||
      changedDate(left.endsAt ?? null, right.endsAt ?? null) ||
      (canonical([...left.periods].sort((a, b) => a.localeCompare(b))) !==
        canonical([...right.periods].sort((a, b) => a.localeCompare(b))) &&
        (settled(left.at) || settled(right.at)))
    );
  }
  if (left.mode === 'per-period' && right.mode === 'per-period') {
    return (['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'] as const).some(
      (period) =>
        changedDate(left.at[period], right.at[period]) ||
        changedDate(left.endsAt?.[period] ?? null, right.endsAt?.[period] ?? null),
    );
  }
  return false;
}

function schoolDefaultsV1(records: readonly StoredRowV1[], scope: PolicyScopeV1) {
  const key = policyScopeKeyV1(schoolOfV1(scope));
  const school = records.filter((row) => row.scope_key === key);
  const present = new Set(school.map((row) => row.field_key));
  const complete =
    schoolFieldCountValidV1(school.length) &&
    present.size === school.length &&
    FIELDS.every((field) => present.has(field) || OPTIONAL_SCHOOL_FIELDS.has(field)) &&
    new Set(school.map((row) => row.version)).size === 1;
  if (!complete) throw new Error('student-portal-policy-defaults-unavailable');
  if (school.some((row) => policyScopeKeyV1(normalizedScope(row.source_scope_json)) !== key))
    throw new Error('student-portal-policy-defaults-unavailable');
  try {
    const defaults = settingsValueV1.parse(schoolValueV1(school));
    normalizeCalendarV1(defaults.calendar);
  } catch {
    throw new Error('student-portal-policy-defaults-unavailable');
  }
  return school;
}

/**
 * Resolution order: school, then class, then shift, then account. The
 * shift comes after its class, so for the same option a shift rule wins and the class's own rule
 * stays stored but inactive; an account rule still wins over both.
 */
function scopeChainV1(
  scope: PolicyScopeV1,
  classId: number | null,
  shift: ShiftV1 | null,
): PolicyScopeV1[] {
  const { academicYear } = scope;
  const chain: PolicyScopeV1[] = [schoolOfV1(scope)];
  if (classId !== null) chain.push({ kind: 'class', academicYear, classId });
  if (shift !== null) chain.push({ kind: 'shift', academicYear, shift });
  if (scope.kind === 'account') chain.push(scope);
  return chain;
}

/** For the reads that list the stored rows: only the ones that act, as in `resolvedValuesV1`. */
export const actingSettingSqlV1 = (
  alias: string,
) => `(${alias}.field_key<>'accessSchedule' OR EXISTS (
  SELECT 1 FROM student_portal.setting switch
  WHERE switch.scope_key=${alias}.scope_key AND switch.field_key='accessEnabled'))`;

function resolvedValuesV1(records: readonly StoredRowV1[], chain: readonly PolicyScopeV1[]) {
  const value: Record<string, unknown> = {};
  const sources: Record<string, PolicyScopeV1> = {};
  for (const origin of chain) {
    const originKey = policyScopeKeyV1(origin);
    const own = records.filter((item) => item.scope_key === originKey);
    for (const row of own) {
      // The switch and its schedules are one unit: without its own switch, no schedule of its own.
      if (row.field_key === 'accessSchedule' && !own.some((o) => o.field_key === 'accessEnabled'))
        continue;
      // Foundation snapshots may annotate inherited values. Only the owning scope overrides.
      if (policyScopeKeyV1(normalizedScope(row.source_scope_json)) !== originKey) continue;
      value[row.field_key] =
        row.field_key === 'calendar' ? normalizeCalendarV1(row.value_json) : row.value_json;
      sources[row.field_key] = origin;
    }
  }
  return { value, sources };
}

const resolvedPolicyV1 = effectiveSettingsV1.pick({ value: true, sources: true });
type ResolvedPolicyV1 = z.infer<typeof resolvedPolicyV1> & {
  enforced: ReturnType<typeof enforceSchoolAccessV1>;
  schoolAccess: ReturnType<typeof accessPlanOfV1>;
  epoch: number;
};
/**
 * Work of one read shared by the targets whose stored rows are identical. Without an account rule
 * among those rows the resolved value, its sources and the enforced value cannot depend on which
 * account is being resolved; only the scope and the version are the account's own. The memory
 * belongs to the read that created it and is never kept by this module.
 */
export type PolicyResolutionMemoV1 = Map<string, ResolvedPolicyV1>;
export const createPolicyResolutionMemoV1 = (): PolicyResolutionMemoV1 => new Map();

/** Shared pure policy resolution for single-target and batched administrative reads. */
export async function resolvePolicySnapshotRowsV1(
  input: PolicyScopeV1,
  rows: readonly Record<string, unknown>[],
  memo?: PolicyResolutionMemoV1,
) {
  const resolved = resolvePolicyValuesRowsV1(input, rows, memo);
  const { settings, classId, shift } = resolved;
  return { ...resolved, policyVersion: `policy:${await hash({ settings, classId, shift })}` };
}

/** The same resolution without the version digest, for a reader that only applies the policy. */
export function resolvePolicyValuesRowsV1(
  input: PolicyScopeV1,
  rows: readonly Record<string, unknown>[],
  memo?: PolicyResolutionMemoV1,
) {
  const scope = normalizedScope(input);
  if (rows.length !== 1 || rows[0]!.resolved !== true)
    throw new Error('student-portal-policy-target-unresolved');
  const target = rows[0]!;
  const memoKey = memo
    ? JSON.stringify([
        scope.kind === 'account' ? ['account', scope.academicYear] : scope,
        target.class_id ?? null,
        target.shift ?? null,
        target.settings_rows,
      ])
    : null;
  let resolved = memoKey === null ? undefined : memo!.get(memoKey);
  if (!resolved) {
    const records = storedRowsV1.parse(target.settings_rows);
    const school = schoolDefaultsV1(records, scope);
    const { value, sources } = resolvedValuesV1(
      records,
      scopeChainV1(scope, targetClassV1(target), targetShiftV1(scope, target)),
    );
    for (const [field, fallback] of Object.entries(OPTIONAL_STORED_POLICY_DEFAULTS_V1))
      if (!(field in value)) {
        value[field] = fallback;
        sources[field] = schoolOfV1(scope);
      }
    const checked = resolvedPolicyV1.parse({ value, sources });
    const schoolValue = settingsValueV1.parse(schoolValueV1(school));
    resolved = {
      ...checked,
      enforced: enforceSchoolAccessV1(checked, schoolValue),
      schoolAccess: accessPlanOfV1(schoolValue),
      epoch: school[0]!.version,
    };
    // An account's own rule makes the result that account's alone.
    if (memoKey !== null && !records.some((row) => row.scope_key.startsWith('account:')))
      memo!.set(memoKey, resolved);
  }
  const classId = targetClassV1(target);
  const shift = targetShiftV1(scope, target);
  const accountVersion = accountVersionV1.parse(target.account_version);
  const version = versionV1.parse(resolved.epoch + accountVersion);
  // Each target receives its own objects: nothing resolved for one can be changed through another.
  const own = <T>(part: T): T => (memo ? structuredClone(part) : part);
  const settings: EffectiveSettingsV1 = {
    scope,
    version,
    value: own(resolved.value),
    sources: own(resolved.sources),
  };
  const { epoch, schoolAccess } = resolved;
  return { settings, enforcedValue: own(resolved.enforced), schoolAccess, classId, shift, epoch };
}
function targetClassV1(target: Record<string, unknown>) {
  return target.class_id === null ? null : targetClassIdV1.parse(target.class_id);
}
/** A shift scope is its own level; any other target takes the shift of its class, if known. */
function targetShiftV1(scope: PolicyScopeV1, target: Record<string, unknown>) {
  if (scope.kind === 'shift') {
    return scope.shift;
  }
  if (target.shift === null || target.shift === undefined) {
    return null;
  }
  return shiftV1.parse(target.shift);
}

type SettingsSetCommandV1 = Extract<AdminCommandV1, { operation: 'settings-set' }>;
type SettingsInheritCommandV1 = Extract<AdminCommandV1, { operation: 'settings-inherit' }>;
type SettingsCommandV1 = SettingsSetCommandV1 | SettingsInheritCommandV1;

function settingsCommandV1(input: unknown): SettingsCommandV1 {
  const command = adminCommandV1.parse(input);
  if (command.operation !== 'settings-set' && command.operation !== 'settings-inherit')
    throw new Error('student-portal-policy-command-invalid');
  return command;
}

async function statementNowV1(tx: StudentPortalPostgresQueryV1) {
  const clock = await tx.unsafe('SELECT statement_timestamp() AS now');
  const raw = clock[0]!.now;
  return raw instanceof Date ? raw : new Date(z.string().parse(raw));
}

function storedMatchesV1(
  previous: Record<string, unknown> | undefined,
  value: unknown,
  scope: PolicyScopeV1,
) {
  return Boolean(
    previous &&
    canonical(previous.value_json) === canonical(value) &&
    canonical(previous.source_scope_json) === canonical(scope),
  );
}

function commandValueV1(command: SettingsSetCommandV1, field: (typeof FIELDS)[number]) {
  return field === 'calendar' ? normalizeCalendarV1(command.value.calendar) : command.value[field];
}

/** No schedule is kept as no row, so levels without one never need migration 0021. Removing a
 * schedule takes effect at once and must be acknowledged. */
async function clearScheduleV1(
  tx: StudentPortalPostgresQueryV1,
  scope: PolicyScopeV1,
  previous: Record<string, unknown> | undefined,
  command: SettingsSetCommandV1,
) {
  if (!previous) return false;
  if (!command.acknowledgeImmediateEffect)
    throw new Error('student-portal-policy-immediate-confirmation-required');
  await tx.unsafe('DELETE FROM student_portal.setting WHERE scope_key=$1 AND field_key=$2', [
    policyScopeKeyV1(scope),
    'accessSchedule',
  ]);
  return true;
}

type ChangedFieldV1 = NonNullable<AuditDetailV1['changed']>[number];
/** What the audit says of an option that took a value: a yes/no one also says which. */
const changedFieldV1 = (field: Field, value: unknown): ChangedFieldV1 =>
  typeof value === 'boolean' ? { field, on: value } : { field };

async function applySettingsSetV1(
  tx: StudentPortalPostgresQueryV1,
  scope: PolicyScopeV1,
  command: SettingsSetCommandV1,
  stored: readonly Record<string, unknown>[],
  nextEpoch: number,
  previousCalendar: unknown,
  now: Date,
) {
  const changed: ChangedFieldV1[] = [];
  for (const field of FIELDS) {
    if (!(field in command.value)) continue;
    const value = commandValueV1(command, field);
    const previous = stored.find((row) => row.field_key === field);
    if (field === 'accessSchedule' && value === null) {
      if (await clearScheduleV1(tx, scope, previous, command)) changed.push({ field });
      continue;
    }
    if (storedMatchesV1(previous, value, scope)) continue;
    const immediate =
      field !== 'calendar' || immediateCalendarChange(previousCalendar, value, now.getTime());
    if (!command.acknowledgeImmediateEffect && immediate)
      throw new Error('student-portal-policy-immediate-confirmation-required');
    await writeField(tx, scope, field, value, nextEpoch);
    changed.push(changedFieldV1(field, value));
  }
  return changed;
}

async function applySettingsInheritV1(
  tx: StudentPortalPostgresQueryV1,
  scope: PolicyScopeV1,
  command: SettingsInheritCommandV1,
) {
  const changed: ChangedFieldV1[] = [];
  const keys = new Set(command.keys);
  // The switch and its schedules go back together, whichever one a page still open asks for.
  if (keys.has('accessEnabled') || keys.has('accessSchedule'))
    keys.add('accessEnabled').add('accessSchedule');
  for (const field of keys) {
    const deleted = await tx.unsafe(
      'DELETE FROM student_portal.setting WHERE scope_key=$1 AND field_key=$2 RETURNING field_key',
      [policyScopeKeyV1(scope), field],
    );
    if (deleted.length) changed.push({ field });
  }
  return changed;
}

async function applySettingsCommandV1(
  tx: StudentPortalPostgresQueryV1,
  scope: PolicyScopeV1,
  command: SettingsCommandV1,
  stored: readonly Record<string, unknown>[],
  nextEpoch: number,
  previousCalendar: unknown,
  now: Date,
) {
  if (command.operation === 'settings-set')
    return applySettingsSetV1(tx, scope, command, stored, nextEpoch, previousCalendar, now);
  return applySettingsInheritV1(tx, scope, command);
}

async function advancePolicyEpochV1(
  tx: StudentPortalPostgresQueryV1,
  scope: PolicyScopeV1,
  nextEpoch: number,
) {
  const advanced = await tx.unsafe(
    'UPDATE student_portal.setting SET version=$1,updated_at=statement_timestamp() WHERE scope_key=$2 RETURNING field_key',
    [nextEpoch, policyScopeKeyV1(schoolOfV1(scope))],
  );
  if (!schoolFieldCountValidV1(advanced.length))
    throw new Error('student-portal-policy-defaults-unavailable');
}

/** One settings change to record: who, where, the command and its receipt, and the new version. */
type PolicyMutationV1 = {
  actor: string;
  scope: PolicyScopeV1;
  command: SettingsCommandV1;
  receiptActor: string;
  requestDigest: string;
  now: Date;
  version: number;
  changed: ChangedFieldV1[];
};

async function savePolicyMutationV1(
  persistence: PortalTransactionV1,
  { actor, scope, command, receiptActor, requestDigest, now, version, changed }: PolicyMutationV1,
) {
  const operationId = crypto.randomUUID();
  if (changed.length)
    await persistence.appendAudit({
      eventId: crypto.randomUUID(),
      at: now.toISOString(),
      actorId: actor,
      accountId: scope.kind === 'account' ? scope.accountId : null,
      scope,
      kind: 'settings-changed',
      result: 'success',
      requestId: command.idempotencyKey,
      version,
      maskedIp: null,
      detail: {
        changed,
        ...(command.operation === 'settings-inherit' ? { inherited: true as const } : {}),
      },
    });
  await persistence.saveIdempotency({
    key: command.idempotencyKey,
    actorId: receiptActor,
    requestDigest,
    operationId,
    version,
    expiresAt: receiptExpiresAtV1(now),
  });
  return { operationId, version };
}

export class PolicyServiceV1 implements EffectivePolicyPortV1 {
  constructor(private readonly sql: StudentPortalPostgresSqlV1) {}

  async read(scope: PolicyScopeV1): Promise<EffectiveSettingsV1> {
    return (await this.readSnapshotInTransaction(this.sql, scope)).settings;
  }

  async readSnapshot(scope: PolicyScopeV1) {
    return this.readSnapshotInTransaction(this.sql, scope);
  }

  /** One SQL snapshot includes the year's class and shift, account version, overrides and school epoch. */
  async readSnapshotInTransaction(tx: StudentPortalPostgresQueryV1, input: PolicyScopeV1) {
    const scope = normalizedScope(input);
    const rows = await tx.unsafe(
      `WITH student AS (
      SELECT a.version::text AS account_version,s.class_id,s.shift FROM student_portal.account a
      LEFT JOIN LATERAL (SELECT class_id,shift FROM student_portal.student_year_v1
        WHERE student_uid=a.student_uid AND academic_year=$5) s ON true
      WHERE a.id=$2::uuid
    ), target AS (
      SELECT CASE WHEN $1='account' THEN (SELECT class_id FROM student) ELSE $3::integer END AS class_id,
        $1<>'account' OR (SELECT class_id FROM student) IS NOT NULL AS resolved,
        COALESCE((SELECT account_version FROM student),'0') AS account_version,
        CASE $1 WHEN 'account' THEN (SELECT shift FROM student) WHEN 'shift' THEN $4::text
          ELSE (SELECT shift FROM student_portal.academic_class_v1 WHERE class_id=$3::integer AND academic_year=$5) END AS shift
    ) SELECT target.*,COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'scope_key',s.scope_key,'field_key',s.field_key,'value_json',s.value_json,'source_scope_json',s.source_scope_json,'version',s.version))
      FROM student_portal.setting s WHERE s.scope_key='school:'||$5::integer
        OR s.scope_key='class:'||$5::integer||':'||target.class_id
        OR s.scope_key='shift:'||$5::integer||':'||target.shift
        OR ($1='account' AND s.scope_key='account:'||$5::integer||':'||$2::uuid)), '[]'::jsonb) AS settings_rows FROM target`,
      [
        scope.kind,
        scope.kind === 'account' ? scope.accountId : null,
        scope.kind === 'class' ? scope.classId : null,
        scope.kind === 'shift' ? scope.shift : null,
        scope.academicYear,
      ],
    );
    return resolvePolicySnapshotRowsV1(scope, rows);
  }

  async mutate(actorId: string, input: unknown) {
    return this.sql.begin((tx) => this.mutateInTransaction(tx, actorId, input));
  }

  /** Runs in the caller's transaction; policy, receipt and audit commit together. */
  async mutateInTransaction(tx: StudentPortalPostgresQueryV1, actorId: string, input: unknown) {
    const actor = z.uuid().parse(actorId).toLowerCase();
    const command = settingsCommandV1(input);
    const scope = normalizedScope(command.scope);
    if (command.operation === 'settings-inherit' && scope.kind === 'school')
      throw new Error('student-portal-school-cannot-inherit');

    const persistence = portalStoreV1(tx);
    await persistence.lockAcademicYear(scope.academicYear);
    const now = await statementNowV1(tx);
    const receiptActor = `policy:${actor}`;
    const requestDigest = await hash({ ...command, scope });
    const replay = await replayReceiptV1(
      tx,
      persistence,
      command.idempotencyKey,
      receiptActor,
      requestDigest,
      now,
      'student-portal-policy-idempotency-conflict',
    );
    if (replay) return replay;

    if (scope.kind === 'shift' && command.operation === 'settings-set') {
      const existing = await tx.unsafe(
        'SELECT 1 FROM student_portal.academic_class_v1 WHERE academic_year=$1 AND shift=$2 LIMIT 1',
        [scope.academicYear, scope.shift],
      );
      if (existing.length === 0) throw new Error('student-portal-shift-invalid-request');
    }
    if (scope.kind === 'account') await persistence.lockAccounts([scope.accountId]);
    const before = await this.readSnapshotInTransaction(tx, scope);
    if (before.settings.version !== command.expectedVersion)
      throw new Error('student-portal-policy-version-conflict');

    const stored = await tx.unsafe(
      'SELECT field_key,value_json,source_scope_json FROM student_portal.setting WHERE scope_key=$1 FOR UPDATE',
      [policyScopeKeyV1(scope)],
    );
    const nextEpoch = versionV1.parse(before.epoch + 1);
    const changed = await applySettingsCommandV1(
      tx,
      scope,
      command,
      stored,
      nextEpoch,
      before.settings.value.calendar,
      now,
    );
    if (changed.length) await advancePolicyEpochV1(tx, scope, nextEpoch);

    const after = await this.readSnapshotInTransaction(tx, scope);
    return savePolicyMutationV1(persistence, {
      actor,
      scope,
      command,
      receiptActor,
      requestDigest,
      now,
      version: after.settings.version,
      changed,
    });
  }
}
