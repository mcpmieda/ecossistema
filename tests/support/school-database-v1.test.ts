// @vitest-environment node
import { expect, it } from 'vitest';
import { migrationsOfV1, schoolMigrationsV1 } from './school-database-v1';

const FOLDERS = [
  'gradebook-simplified',
  'student-portal',
  'attendance',
  'student-photos',
  'library',
  'admin-access',
];

it('has every migration of the school in the order of the test database, each one once', () => {
  const ordered = schoolMigrationsV1();
  expect(ordered.filter((path, index) => ordered.indexOf(path) !== index)).toEqual([]);
  // 0001 of the Banco was rebuilt from the live catalog with 0002 already in it.
  expect(FOLDERS.flatMap(migrationsOfV1).filter((path) => !ordered.includes(path))).toEqual([
    'gradebook-simplified/0002_import_diagnostics_audit_v1.sql',
    'admin-access/0006_group_change_retention_v1.sql',
  ]);
});
