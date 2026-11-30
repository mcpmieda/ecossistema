import { z } from 'zod';
import { gradebookAcademicYearSchemaV2 as yearV1 } from '../academic-year-v2';

/** Admin panel ↔ Pages ↔ notas-onedrive-sync Worker. No grades or student names ever travel here. */
export const ONEDRIVE_SYNC_CONTRACT_VERSION_V1 = 1;
export const ONEDRIVE_SYNC_BODY_BYTES_V1 = 4096;

const graphIdV1 = z
  .string()
  .min(1)
  .max(256)
  .regex(/^[A-Za-z0-9!_.:-]+$/u);

export const oneDriveSyncRequestSchemaV1 = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status') }).strict(),
  z.object({ action: z.literal('folders'), parentId: graphIdV1.nullable() }).strict(),
  z
    .object({ action: z.literal('preview'), folderId: graphIdV1, testWebhook: z.boolean() })
    .strict(),
  z
    .object({
      action: z.literal('set-folder'),
      year: yearV1,
      folderId: graphIdV1,
      folderPath: z.string().min(1).max(400),
    })
    .strict(),
  z.object({ action: z.enum(['enable', 'disable', 'pause', 'resume', 'read-all']) }).strict(),
  z.object({ action: z.literal('read-now'), fileId: graphIdV1 }).strict(),
  // A source of an academic year: a whole folder (its workbooks) or one workbook (e.g. the Relação).
  z
    .object({
      action: z.literal('add-source'),
      year: yearV1,
      itemId: graphIdV1,
      kind: z.enum(['folder', 'file']),
      path: z.string().min(1).max(400),
    })
    .strict(),
  z.object({ action: z.literal('remove-source'), itemId: graphIdV1 }).strict(),
  // A Relação was applied elsewhere (manual import): the year's teacher workbooks are read again.
  z.object({ action: z.literal('reread-year'), year: yearV1 }).strict(),
  // Links between workbooks (#1541): the refresh is switched on/off, checked whole, and works on
  // the folders or workbooks chosen here (destinations); their sources are found in the links.
  z.object({ action: z.enum(['links-on', 'links-off', 'links-check-all']) }).strict(),
  // Recalculation of the cells that depend on the links (#1541): off unless switched on.
  z.object({ action: z.enum(['links-recalc-on', 'links-recalc-off']) }).strict(),
  z
    .object({
      action: z.literal('links-add-target'),
      itemId: graphIdV1,
      kind: z.enum(['folder', 'file']),
      path: z.string().min(1).max(400),
    })
    .strict(),
  z.object({ action: z.literal('links-remove-target'), itemId: graphIdV1 }).strict(),
  z.object({ action: z.literal('links-refresh-now'), fileId: graphIdV1 }).strict(),
]);
export type OneDriveSyncRequestV1 = z.infer<typeof oneDriveSyncRequestSchemaV1>;
export type OneDriveSyncCommandV1 = Exclude<
  OneDriveSyncRequestV1,
  { action: 'status' | 'folders' | 'preview' }
>;

const outcomeV1 = z.enum([
  'applied',
  'no-changes',
  'blocked',
  'rejected',
  'unreadable',
  'ignored',
  'too-large',
  'failed',
]);

export const oneDriveSyncFileSchemaV1 = z.object({
  id: z.string(),
  name: z.string(),
  size: z.number(),
  modifiedAt: z.string(),
  state: z.enum(['idle', 'pending', 'reading']),
  removed: z.boolean(),
  lastOutcome: outcomeV1.nullable(),
  lastCode: z.string().nullable(),
  lastReadAt: z.number().nullable(),
  lastReadMs: z.number().nullable(),
  lastSavedToWrittenMs: z.number().nullable(),
  /** When grades of the file last went into the Banco (absent in older records). */
  lastAppliedAt: z.number().nullable().optional(),
  /** Students the last read held by the Relação checks (absent when none). */
  heldStudents: z.number().int().min(0).optional(),
});

export const oneDriveLinkOutcomeSchemaV1 = z.enum([
  'unchanged',
  'written',
  'no-links',
  'locked',
  'changed-meanwhile',
  'settling',
  'too-large',
  'gone',
  'failed',
]);

/** One workbook whose links the sync keeps up to date. Counts and dates only. */
export const oneDriveLinkFileSchemaV1 = z.object({
  id: z.string(),
  name: z.string(),
  state: z.enum(['idle', 'pending', 'working']),
  removed: z.boolean(),
  dueAt: z.number().nullable(),
  lastOutcome: oneDriveLinkOutcomeSchemaV1.nullable(),
  lastCode: z.string().nullable(),
  lastCheckedAt: z.number().nullable(),
  lastWrittenAt: z.number().nullable(),
  changedCells: z.number().int().min(0).nullable(),
  unavailableLinks: z.number().int().min(0).nullable(),
  sources: z.number().int().min(0),
  /** Cells recalculated at the last write, and what was left as it is (for the audit). */
  recalcCells: z.number().int().min(0).nullable().optional(),
  recalcSkipped: z.number().int().min(0).nullable().optional(),
  recalcNote: z.string().max(500).nullable().optional(),
});

export const oneDriveLinksStatusSchemaV1 = z.object({
  enabled: z.boolean(),
  /** Recalculation of the dependent cells switched on. */
  recalc: z.boolean().optional(),
  targets: z.array(
    z.object({
      itemId: z.string(),
      kind: z.enum(['folder', 'file']),
      path: z.string(),
      setBy: z.string(),
      setAt: z.number(),
    }),
  ),
  files: z.array(oneDriveLinkFileSchemaV1),
});

export const oneDriveSyncStatusSchemaV1 = z.object({
  settings: z.object({
    enabled: z.boolean(),
    paused: z.boolean(),
    maxParallel: z.number(),
  }),
  activeYear: yearV1.nullable(),
  folders: z.array(
    z.object({
      year: yearV1,
      folderId: z.string(),
      folderPath: z.string(),
      setBy: z.string(),
      setAt: z.number(),
    }),
  ),
  /** Every folder or workbook read, each tied to its academic year (absent before sources existed). */
  sources: z
    .array(
      z.object({
        itemId: z.string(),
        kind: z.enum(['folder', 'file']),
        path: z.string(),
        year: yearV1,
        setBy: z.string(),
        setAt: z.number(),
      }),
    )
    .optional(),
  breakerUntil: z.number().nullable(),
  /** The deployed code version the coordinator runs (first 8 characters), when known. */
  codeVersion: z.string().max(64).nullable().optional(),
  /** Most reads at once; settings.maxParallel is the limit the sync uses now (absent in older records). */
  parallelCeiling: z.number().int().min(1).optional(),
  webhook: z.object({ active: z.boolean(), expiresAt: z.string().nullable() }),
  lastDeltaAt: z.number().nullable(),
  files: z.array(oneDriveSyncFileSchemaV1),
  /** Links between workbooks (#1541); absent in older records. */
  links: oneDriveLinksStatusSchemaV1.optional(),
  events: z.array(
    z.object({
      at: z.number(),
      kind: z.string(),
      actor: z.string().nullable(),
      detail: z.string(),
    }),
  ),
});
export type OneDriveSyncStatusV1 = z.infer<typeof oneDriveSyncStatusSchemaV1>;

export const oneDriveSyncFolderSchemaV1 = z.object({
  id: z.string(),
  name: z.string(),
  childFolders: z.number(),
});
export const oneDriveSyncWorkbookEntrySchemaV1 = z.object({
  id: z.string(),
  name: z.string(),
  size: z.number(),
});

export const oneDriveSyncPreviewSchemaV1 = z.object({
  workbooks: z.number(),
  workbookBytes: z.number(),
  names: z.array(z.string()),
  sample: z.object({
    outcome: z.enum(['ready', 'blocked', 'unreadable', 'too-large', 'failed', 'none']),
    code: z.string().nullable(),
    readMs: z.number().nullable(),
    diagnostics: z.number().nullable(),
  }),
  webhook: z.object({ tested: z.boolean(), accepted: z.boolean().nullable() }),
});

export const oneDriveSyncResponseSchemaV1 = z.discriminatedUnion('state', [
  z.object({
    contractVersion: z.literal(1),
    state: z.literal('status'),
    status: oneDriveSyncStatusSchemaV1,
  }),
  z.object({
    contractVersion: z.literal(1),
    state: z.literal('folders'),
    parentId: z.string().nullable(),
    folders: z.array(oneDriveSyncFolderSchemaV1),
    /** The workbooks of that folder, to choose one file as a source. */
    files: z.array(oneDriveSyncWorkbookEntrySchemaV1).optional(),
  }),
  z.object({
    contractVersion: z.literal(1),
    state: z.literal('preview'),
    preview: oneDriveSyncPreviewSchemaV1,
  }),
  z.object({
    contractVersion: z.literal(1),
    state: z.enum(['invalid-request', 'not-authorized', 'unavailable']),
  }),
]);
export type OneDriveSyncResponseV1 = z.infer<typeof oneDriveSyncResponseSchemaV1>;

/** Trusted caller identity, set by the Pages route from the admin session. */
export type OneDriveSyncActorV1 = { readonly id: string; readonly name: string };
