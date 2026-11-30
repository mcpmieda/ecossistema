/** The disposable local database of the Portal's PostgreSQL tests; any other target is refused. */
export function portalTestDatabaseUrlV1(refusal: string): URL {
  const target = new URL(process.env.PORTAL_TEST_DATABASE_URL ?? 'http://invalid');
  if (
    target.protocol !== 'postgres:' ||
    target.hostname !== '127.0.0.1' ||
    target.pathname !== '/portal705_test' ||
    target.search ||
    target.hash
  )
    throw new Error(refusal);
  return target;
}
