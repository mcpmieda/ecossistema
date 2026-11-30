// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = (path: string) => readFileSync(path, 'utf8');

/** Owner decision #1473: the ADM's photo reads use the Worker's own cache, as the Portal's; writes never do. */
describe('student photo cache scope', () => {
  it('reads the avatar batch, the catalog and the Portal photo through the cached reader', () => {
    for (const path of [
      'server/student-photos/http/runtime-v1.ts',
      'server/student-photos/catalog-service-v1.ts',
      'server/student-portal/photos/http-v1.ts',
    ])
      expect(source(path), path).toContain('readOnlyPhotoStorageV1(');
  });

  it('never caches the write and publication paths', () => {
    const writes = source('server/student-photos/runtime-service-v1.ts');
    expect(writes).not.toContain('readOnlyPhotoStorageV1');
    expect(writes).not.toContain('caches');
  });
});
