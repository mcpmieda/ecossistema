import { z } from 'zod';
import { STUDENT_NAME_MAX_LENGTH_V1 } from '../student-identity/student-identity-v1';
import {
  accountStateV1,
  academicLinkV1,
  commandMetaV1,
  eligibilityStateV1,
  instantV1,
  pageCursorV1,
  pageRequestV1,
  periodV1,
  portalIdV1,
  portalYearV1,
  publicationStateV1,
  revisionV1,
  scopeV1,
  versionV1,
  policyScopeV1,
} from './core-v1';
import { qrUrlV1 } from './auth-v1';
import { ACCESS_SCHEDULE_INPUT_MAX_V1 } from './access-schedule-v1';
import {
  effectiveSettingsV1,
  policyFieldV1,
  POLICY_FIELDS_V1,
  settingsOverrideV1,
} from './policy-v1';
import {
  calendarFitsYearV1,
  schoolCalendarDaysInputV1,
  schoolCalendarV1,
} from './school-calendar-v1';
import { schoolBellsDaysV1, schoolBellsV1 } from './school-bells-v1';
import { publicationInheritCommandV1 } from './customizations-v1';
import {
  bulkActionV1,
  bulkCursorV1,
  bulkExecuteCommandV1,
  bulkPreviewQueryV1,
  bulkPreviewResponseV1,
} from './bulk-v1';

/** One request removes at most this many accounts: more than a whole last grade. */
export const REMOVABLE_ACCOUNTS_MAX_V1 = 200;

// Private binding metadata only. Valid shape does not authenticate the caller.
export const trustedAdminContextV1 = z
  .object({
    actorId: portalIdV1,
    actorName: z.string().min(1).max(200).optional(),
    tenantId: portalIdV1,
    requestId: portalIdV1,
    authenticatedAt: instantV1,
    capability: z.enum(['platform.settings.read', 'platform.settings.write']),
    clientIp: z.union([z.ipv4(), z.ipv6()]).nullable().optional(),
    /** Asked by a page in the school year of test (BN-DEC-187). */
    testYear: z.literal(true).optional(),
  })
  .strict();

/** The school year says where the student is: the first card opens the account of who is in a class. */
const account = { ...commandMetaV1, academicYear: portalYearV1, accountId: portalIdV1 };
const printModeV1 = z.enum(['qr-only', 'qr-name']);
export const adminCommandV1 = z
  .discriminatedUnion('operation', [
    bulkExecuteCommandV1,
    publicationInheritCommandV1,
    z.object({ ...account, operation: z.literal('qr-issue') }).strict(),
    z.object({ ...account, operation: z.literal('qr-reprint') }).strict(),
    z
      .object({ ...account, operation: z.literal('qr-regenerate'), confirmed: z.literal(true) })
      .strict(),
    z
      .object({ ...account, operation: z.literal('password-reset'), confirmed: z.literal(true) })
      .strict(),
    z
      .object({ ...account, operation: z.literal('account-reset'), confirmed: z.literal(true) })
      .strict(),
    // Excluir contas: who has no class in the school year in course, or left it.
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('accounts-remove'),
        academicYear: portalYearV1,
        accountIds: z.array(portalIdV1).min(1).max(REMOVABLE_ACCOUNTS_MAX_V1),
        confirmed: z.literal(true),
      })
      .strict(),
    z
      .object({
        ...account,
        operation: z.literal('block'),
        blocked: z.boolean(),
        confirmed: z.literal(true),
      })
      .strict(),
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('sessions-revoke'),
        scope: scopeV1,
        sessionId: portalIdV1.optional(),
        confirmed: z.literal(true),
      })
      .strict(),
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('settings-set'),
        scope: policyScopeV1,
        value: settingsOverrideV1,
        acknowledgeImmediateEffect: z.boolean(),
      })
      .strict(),
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('settings-inherit'),
        scope: policyScopeV1,
        keys: z.array(policyFieldV1).min(1).max(POLICY_FIELDS_V1.length),
      })
      .strict(),
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('publish'),
        scope: scopeV1,
        period: periodV1,
        targetDataVersion: revisionV1,
      })
      .strict(),
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('publish-update'),
        scope: scopeV1,
        period: periodV1,
        targetDataVersion: revisionV1,
      })
      .strict(),
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('unpublish'),
        scope: scopeV1,
        period: periodV1,
        confirmed: z.literal(true),
      })
      .strict(),
    // Calendário escolar: the whole year's marked days, school-wide.
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('school-calendar-set'),
        academicYear: portalYearV1,
        days: schoolCalendarDaysInputV1,
        /** The first school day these days put in force (calendarStartV1), once the person agreed to
         * what it does; needed only when saving changes it. */
        confirmStartsOn: z.iso.date().nullable().optional(),
      })
      .strict()
      .refine(calendarFitsYearV1, 'Day outside the school year'),
    // Horário das aulas: each lesson's and the break's time, school-wide.
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('school-bells-set'),
        academicYear: portalYearV1,
        bells: schoolBellsDaysV1,
      })
      .strict(),
    z
      .object({
        ...commandMetaV1,
        operation: z.literal('qr-batch'),
        academicYear: portalYearV1,
        classId: z.number().int().positive(),
        accountIds: z.array(portalIdV1).min(1).max(100),
        mode: printModeV1.default('qr-name'),
        confirmed: z.literal(true),
      })
      .strict(),
  ])
  .superRefine((v, ctx) => {
    if (v.operation === 'sessions-revoke' && v.sessionId && v.scope.kind !== 'account')
      ctx.addIssue({
        code: 'custom',
        path: ['scope'],
        message: 'Individual session requires account scope',
      });
    if (
      (v.operation === 'qr-batch' || v.operation === 'accounts-remove') &&
      new Set(v.accountIds).size !== v.accountIds.length
    )
      ctx.addIssue({ code: 'custom', path: ['accountIds'], message: 'Duplicate account' });
    if (v.operation === 'settings-set') {
      const { accessSchedule, calendar } = v.value;
      const disclosure = calendar?.disclosure;
      const schedules = [
        accessSchedule,
        calendar?.finalAgenda?.schedule,
        ...(disclosure?.mode === 'agenda'
          ? Object.values(disclosure.periods).map((plan) => plan.schedule)
          : []),
      ];
      if (schedules.some((schedule) => (schedule?.length ?? 0) > ACCESS_SCHEDULE_INPUT_MAX_V1))
        ctx.addIssue({ code: 'custom', path: ['value'], message: 'Too many scheduled actions' });
    }
  });
export const auditKindV1 = z.enum([
  'login',
  'login-failed',
  'activated',
  'password-reset',
  'account-reset',
  'qr-issued',
  'qr-reprinted',
  'qr-regenerated',
  'blocked',
  'unblocked',
  'session-revoked',
  'birth-changed',
  'settings-changed',
  'published',
  'unpublished',
  'projection-updated',
  'links-closed',
  'account-removed',
]);
/** What the school decides for everybody of a scope: these events of the school and of its shift are
 * told in each class too (owner decision 24/12/2026). Any other event is about one student. */
export const AUDIT_DECISIONS_V1 = [
  'settings-changed',
  'published',
  'unpublished',
  'links-closed',
] as const satisfies readonly z.infer<typeof auditKindV1>[];
export const adminQueryV1 = z
  .object({
    contractVersion: z.literal(1),
    operation: z.enum([
      'birth-year',
      'settings',
      'publication',
      'audit',
      'audit-detail',
      'presence',
      'health',
      'bulk-preview',
      'school-calendar',
      'school-bells',
    ]),
    scope: policyScopeV1,
    page: pageRequestV1.extend({ cursor: bulkCursorV1.optional() }),
    action: bulkActionV1.optional(),
    from: instantV1.optional(),
    until: instantV1.optional(),
    event: auditKindV1.optional(),
    result: z.enum(['success', 'denied', 'failed']).optional(),
    includeReadContext: z.literal(true).optional(),
    includeEntities: z.literal(true).optional(),
    /** What each decision changed, for a page that knows it: an older open one refuses the field. */
    includeChanges: z.literal(true).optional(),
    includeSchoolAccess: z.literal(true).optional(),
    eventId: portalIdV1.optional(),
  })
  .strict()
  .refine(
    (v) => !v.from || !v.until || Date.parse(v.from) <= Date.parse(v.until),
    'Invalid interval',
  )
  // A shift is a policy level only: its settings can be read, nothing else is scoped by shift.
  .refine(
    (v) => v.scope.kind !== 'shift' || v.operation === 'settings',
    'Shift scope is only for settings',
  )
  .refine(
    (v) => v.operation !== 'audit-detail' || v.eventId !== undefined,
    'Audit detail requires eventId',
  )
  .refine(
    (v) => !v.includeReadContext || v.operation === 'audit-detail',
    'Read context requires audit detail',
  )
  .refine(
    (v) => v.operation !== 'birth-year' || v.scope.kind === 'account',
    'The birth year is read for one student',
  )
  .refine(
    (v) =>
      (!v.includeEntities && !v.includeChanges) ||
      v.operation === 'audit' ||
      v.operation === 'audit-detail',
    'Entities and changes require audit',
  )
  .refine(
    (v) => !v.includeSchoolAccess || v.operation === 'settings',
    'School access requires settings',
  )
  .refine(
    (v) =>
      v.operation === 'bulk-preview'
        ? bulkPreviewQueryV1.safeParse(v).success
        : v.action === undefined && pageRequestV1.safeParse(v.page).success,
    'Invalid bulk preview',
  );
export const accountSummaryV1 = z
  .object({
    accountId: portalIdV1,
    link: academicLinkV1,
    name: z.string().max(STUDENT_NAME_MAX_LENGTH_V1),
    classLabel: z.string().max(80),
    /** Null: no card yet, and so no account (openAccountsV1). */
    state: accountStateV1.nullable(),
    eligibility: eligibilityStateV1,
    blocked: z.boolean(),
    version: versionV1,
  })
  .strict();
const card = { accountId: portalIdV1, qr: qrUrlV1 };
export const printCardV1 = z.discriminatedUnion('mode', [
  z.object({ ...card, mode: z.literal('qr-only') }).strict(),
  z
    .object({
      ...card,
      mode: z.literal('qr-name'),
      name: z.string().min(1).max(STUDENT_NAME_MAX_LENGTH_V1),
    })
    .strict(),
]);
/**
 * Why a sign-in was refused and what helps support the family. Only operational facts about the
 * attempt itself: never a secret, a mark or another student.
 */
const AUDIT_REASONS_V1 = [
  'wrong-pin',
  'wrong-password',
  'temporarily-blocked',
  'verification-required',
  'access-closed',
  'card-replaced',
  'account-blocked',
  'not-enrolled',
  'calendar-pending',
  'first-access-pending',
  'first-access-not-ready',
  'password-window-expired',
  'already-active',
  'retry-needed',
] as const;
/** The school's documents of the year, told in the audit beside the policy options. */
const AUDIT_CHANGED_V1 = [...POLICY_FIELDS_V1, 'school-calendar', 'school-bells'] as const;
export const auditDetailV1 = z
  .object({
    /** The trimester or the annual result a publication is of. */
    period: periodV1.optional(),
    /** What a decision changed; `on`: what a yes/no option became. */
    changed: z
      .array(z.object({ field: z.enum(AUDIT_CHANGED_V1), on: z.boolean().optional() }).strict())
      .max(AUDIT_CHANGED_V1.length)
      .optional(),
    /** It went back to the default instead of taking a value of its own. */
    inherited: z.literal(true).optional(),
    reason: z.enum(AUDIT_REASONS_V1).optional(),
    step: z.enum(['card', 'pin', 'password', 'create']).optional(),
    failures: z.number().int().min(0).max(1000).optional(),
    blockAfter: z.number().int().min(1).max(1000).optional(),
    blockedUntil: instantV1.optional(),
    keepConnected: z.boolean().optional(),
    device: z
      .object({
        platform: z.enum(['android', 'ios', 'windows', 'macos', 'linux', 'chromeos', 'other']),
        browser: z.enum(['chrome', 'safari', 'firefox', 'edge', 'samsung', 'other']),
      })
      .strict()
      .optional(),
  })
  .strict();
export type AuditDetailV1 = z.infer<typeof auditDetailV1>;
export const auditEventV1 = z
  .object({
    eventId: portalIdV1,
    at: instantV1,
    actorId: portalIdV1,
    accountId: portalIdV1.nullable(),
    scope: policyScopeV1,
    kind: auditKindV1,
    result: z.enum(['success', 'denied', 'failed']),
    requestId: portalIdV1,
    version: versionV1,
    maskedIp: z.string().max(64).nullable(),
    detail: auditDetailV1.optional(),
    entities: z
      .object({
        actorName: z.string().max(200).nullable(),
        subjectName: z.string().max(STUDENT_NAME_MAX_LENGTH_V1).nullable(),
        classId: z.number().int().positive().nullable(),
        classLabel: z.string().max(80).nullable(),
      })
      .strict()
      .optional(),
  })
  .strict();
const base = { contractVersion: z.literal(1), requestId: portalIdV1 };
const paging = { nextCursor: pageCursorV1.nullable() };
export const adminResponseV1 = z.discriminatedUnion('state', [
  bulkPreviewResponseV1,
  z
    .object({
      ...base,
      state: z.literal('birth-year'),
      /** The PIN of the first access; null while the registration has to be checked. */
      year: z
        .string()
        .regex(/^\d{4}$/u)
        .nullable(),
    })
    .strict(),
  z.object({ ...base, state: z.literal('settings'), settings: effectiveSettingsV1 }).strict(),
  z
    .object({
      ...base,
      state: z.literal('publication'),
      items: z
        .array(
          z
            .object({
              period: periodV1,
              state: publicationStateV1,
              availableRevision: revisionV1.nullable(),
              publishedRevision: revisionV1.nullable(),
              version: versionV1,
              publishedCount: z.number().int().nonnegative().optional(),
              targetCount: z.number().int().nonnegative().optional(),
            })
            .strict(),
        )
        .max(6),
    })
    .strict(),
  z
    .object({
      ...base,
      state: z.literal('audit'),
      items: z.array(auditEventV1).max(100),
      ...paging,
    })
    .strict(),
  z
    .object({
      ...base,
      state: z.literal('audit-detail'),
      observedAt: instantV1.optional(),
      event: auditEventV1,
      ip: z.union([z.ipv4(), z.ipv6()]).nullable(),
      ipExpiresAt: instantV1.nullable(),
    })
    .strict(),
  z
    .object({
      ...base,
      state: z.literal('presence'),
      connectedStudents: z.number().int().nonnegative().safe(),
      observedAt: instantV1,
      windowSeconds: z.literal(60),
    })
    .strict(),
  z
    .object({
      ...base,
      state: z.literal('health'),
      status: z.enum(['normal', 'attention', 'intervention']),
    })
    .strict(),
  z
    .object({ ...base, state: z.literal('school-calendar'), calendar: schoolCalendarV1.nullable() })
    .strict(),
  z.object({ ...base, state: z.literal('school-bells'), bells: schoolBellsV1.nullable() }).strict(),
  z
    .object({
      ...base,
      state: z.literal('committed'),
      operationId: portalIdV1,
      version: versionV1,
    })
    .strict(),
  z
    .object({
      ...base,
      state: z.literal('qr'),
      cards: z.array(printCardV1).min(1).max(100),
      version: versionV1,
    })
    .strict(),
]);
export const ADMIN_BODY_BYTES_V1 = 65536;
export type AdminCommandV1 = z.infer<typeof adminCommandV1>;
export type AdminQueryV1 = z.infer<typeof adminQueryV1>;
export type AdminResponseV1 = z.infer<typeof adminResponseV1>;
