// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

describe('Entra Maintenance workflow', () => {
  it.each([
    'validate-runtime-credential',
    'maintenance-plan',
    'maintenance-due',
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
