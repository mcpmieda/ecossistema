import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resolveConfig } from 'prettier';
import { z } from 'zod';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const source = (path: string) => readFileSync(join(root, path), 'utf8');
const identityStateSchema = z.object({
  shared_student_identity_1114: z.object({
    issue: z.literal(1114),
    pull_request: z.literal(1115),
    canonical_key: z.literal('studentUid'),
    migration: z.literal('0018_shared_student_identity_v1.sql'),
    status: z.literal('applied-and-postflight-verified'),
    production_migration_applied: z.literal(true),
    production_migration_version: z.literal(20260922212633),
    evidence: z.literal('docs/student-identity/POSTFLIGHT_1114.md'),
  }),
});
const projectionStateSchema = z.object({
  legacy_projection_removal_0019: z.object({
    pull_request: z.literal(1122),
    migration: z.literal('0019_remove_legacy_projection_v1.sql'),
    status: z.literal('applied-and-technical-postflight-verified'),
    production_migration_applied: z.literal(true),
    production_migration_version: z.literal(20260923164053),
    validated_source_head: z.literal('f01a410a8dd3e58ff1ee664ba3ee2e5b424aa20c'),
    evidence: z.literal('docs/student-portal/POSTFLIGHT_0019.md'),
    authenticated_grade_display_after_migration: z.literal('confirmed-by-owner-2026-09-23'),
  }),
});

/** Reuses the installed formatter's public YAML config loader, not substring matching or a custom parser. */
async function readYamlDocument(path: string) {
  const document: unknown = await resolveConfig(path, { config: path, useCache: false });
  return document;
}

describe('current canonical project state', () => {
  it('parses the applied identity and projection blocks and finds their evidence', async () => {
    const gradebookState = await readYamlDocument(join(root, 'docs/gradebook/PROJECT_STATE.yaml'));
    const portalState = await readYamlDocument(
      join(root, 'docs/student-portal/PROJECT_STATE.yaml'),
    );
    for (const state of [gradebookState, portalState]) {
      const identity = identityStateSchema.parse(state).shared_student_identity_1114;
      expect(identity.production_migration_applied).toBe(true);
      const evidence = source(identity.evidence);
      expect(evidence).toContain(String(identity.production_migration_version));
      expect(evidence).toContain('0e4c1f1298c6f69e5acf12f4ebe0464ea0ea97ab');
      const projection = projectionStateSchema.parse(state).legacy_projection_removal_0019;
      const projectionEvidence = source(projection.evidence);
      expect(projectionEvidence).toContain(String(projection.production_migration_version));
      expect(projectionEvidence).toContain('54aef301d949cbe5da5de07977580722491563ad');
      expect(projectionEvidence).toContain(projection.validated_source_head);
    }
  });

  it('rejects malformed YAML and an identity block nested under an unrelated key', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'identity-project-state-'));
    const file = join(directory, 'state.yaml');
    try {
      writeFileSync(file, 'invalid: [\n');
      await expect(readYamlDocument(file)).rejects.toThrow();
      writeFileSync(
        file,
        `unrelated:\n  shared_student_identity_1114:\n    issue: 1114\n    pull_request: 1115\n    canonical_key: studentUid\n    migration: 0018_shared_student_identity_v1.sql\n    status: applied-and-postflight-verified\n    production_migration_applied: true\n    production_migration_version: 20260922212633\n    evidence: docs/student-identity/POSTFLIGHT_1114.md\n`,
      );
      expect(identityStateSchema.safeParse(await readYamlDocument(file)).success).toBe(false);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
