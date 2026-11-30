// @vitest-environment node
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const workflow = readFileSync('.github/workflows/entra-maintenance.yml', 'utf8');

describe('Entra Maintenance workflow', () => {
  it('keeps the bounded Maintenance invariants', () => {
    expect(workflow).toContain('environment: maintenance');
    expect(workflow).toContain('id-token: write');
    expect(workflow).toContain('pages secret put');
    expect(workflow).toMatch(
      /secret put "\$SECRET_NAME"\s+--config wrangler\.notas-onedrive-sync\.jsonc/u,
    );
    expect(workflow).toContain('deploy-cloudflare-pages.yml');
    expect(workflow).toContain('node-version: 22');
    expect(readFileSync('scripts/entra/maintenance-plan.ts', 'utf8')).not.toMatch(
      /method: ['"](POST|PATCH|DELETE)['"]/u,
    );
    expect(readFileSync('docs/infra/ENTRA_MAINTENANCE_OIDC.md', 'utf8')).toContain(
      'Application.ReadWrite.OwnedBy',
    );
  });

  it('refuses orphan repair once the Pages secret of the slot was written', () => {
    expect(workflow).toContain('"$RUNNER_TEMP/pages-secret-written"');
    expect(workflow).toContain(
      'name: entra-pages-secret-written-${{ inputs.target }}-${{ inputs.slot }}',
    );
    expect(workflow).toContain(
      'actions/artifacts?name=entra-pages-secret-written-${TARGET}-${SLOT}',
    );
    expect(workflow).toContain('test "$written_after" = "0"');
  });

  it.each([
    'validate-runtime-credential',
    'maintenance-plan',
    'maintenance-rotate',
    'certificate-validity',
  ])('loads scripts/entra/%s.ts under Node strip-only TypeScript', (name) => {
    const result = spawnSync(
      process.execPath,
      [
        '--experimental-strip-types',
        '--input-type=module',
        '-e',
        `await import('./scripts/entra/${name}.ts')`,
      ],
      { encoding: 'utf8' },
    );
    expect(result.stderr).not.toContain('ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX');
    expect(result.status).toBe(0);
  });
});
