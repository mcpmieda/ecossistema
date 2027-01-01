import { z } from 'zod';
import {
  CLOUD_AT_ONCE_V1,
  CLOUD_FILE_BYTES_V1,
  CLOUD_MINE_V1,
  CLOUD_ONEDRIVE_V1,
  type CloudPanelChangeV1,
  type CloudRequestV1,
  type CloudTrailV1,
} from '../../../../../shared/teachers/cloud-v1';

/** An item of the OneDrive. Whether it may be touched is not for here: see trail-v1.ts. */
export const cloudIdSchemaV1 = z.string().regex(/^[A-Za-z0-9!_-]{8,120}$/u);
const ids = z.array(cloudIdSchemaV1).max(40);
export const cloudTrailSchemaV1 = z
  .object({
    from: z.union([
      z.literal(CLOUD_MINE_V1),
      z.uuid(),
      z.templateLiteral([CLOUD_ONEDRIVE_V1, cloudIdSchemaV1]),
    ]),
    ids,
  })
  .strict() satisfies z.ZodType<CloudTrailV1>;
const some = z.array(cloudTrailSchemaV1).min(1).max(CLOUD_AT_ONCE_V1);
const dropped = z.array(cloudIdSchemaV1).min(1).max(CLOUD_AT_ONCE_V1);
const name = z.string().min(1).max(255);
export const cloudClashSchemaV1 = z.enum(['fail', 'rename', 'replace']);
const op = <Name extends string, Shape extends z.ZodRawShape>(operation: Name, shape: Shape) =>
  z.object({ operation: z.literal(operation), ...shape }).strict();
const robot = z.boolean().optional();
export const cloudVersionSchemaV1 = z.string().regex(/^[\w.-]{1,40}$/u);

export const cloudRequestSchemaV1 = z.discriminatedUnion('operation', [
  op('folder', { into: cloudTrailSchemaV1, name, robot }),
  op('rename', { at: cloudTrailSchemaV1, name, robot }),
  op('move', { items: some, into: cloudTrailSchemaV1, robot }),
  op('copy', { items: some, into: cloudTrailSchemaV1, robot }),
  op('drop', { items: some, robot }),
  op('restore', { ids: dropped, robot }),
  op('erase', { ids: dropped, robot }),
  op('send', { at: cloudTrailSchemaV1, to: z.array(z.guid()).min(1).max(60), robot }),
  op('unsend', { id: z.uuid(), robot }),
  op('version', {
    at: cloudTrailSchemaV1,
    version: cloudVersionSchemaV1,
    over: cloudVersionSchemaV1.optional(),
    robot,
  }),
  op('upload', {
    into: cloudTrailSchemaV1,
    name,
    size: z
      .number()
      .int()
      .min(0)
      .max(CLOUD_FILE_BYTES_V1 * 10),
    clash: cloudClashSchemaV1,
    robot,
  }),
]) satisfies z.ZodType<CloudRequestV1>;

export const cloudSearchSchemaV1 = z
  .object({
    at: cloudTrailSchemaV1,
    text: z.string().trim().min(2).max(80),
    next: z.string().max(200_000).nullable(),
  })
  .strict();

export const cloudPanelChangeSchemaV1 = z.discriminatedUnion('operation', [
  op('settings', {
    on: z.boolean().optional(),
    sends: z.boolean().optional(),
    robot: z.boolean().optional(),
  }),
  op('root', { id: cloudIdSchemaV1 }),
  op('link', { oid: z.guid(), folder: cloudIdSchemaV1.nullable() }),
  op('link-suggested', {
    pairs: z
      .array(z.object({ oid: z.guid(), folder: cloudIdSchemaV1 }).strict())
      .min(1)
      .max(60),
  }),
  op('create', { oid: z.guid(), name }),
  op('give', { id: cloudIdSchemaV1 }),
  op('take-back', { id: z.uuid() }),
  op('index', { again: z.boolean().optional() }),
]) satisfies z.ZodType<CloudPanelChangeV1>;
