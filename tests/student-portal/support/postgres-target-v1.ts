import postgres from 'postgres';
import { installSchoolSchemaV1 } from '../../support/school-database-v1';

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

/** A database of the suite's own on that server, with the school's whole schema; `close` drops it. */
export async function schoolPostgresV1(prefix: string, refusal: string) {
  const target = portalTestDatabaseUrlV1(refusal);
  const name = `${prefix}_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`;
  const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
  await cluster.unsafe('CREATE DATABASE ' + name);
  /** The database as one of its roles. The Worker's driver asks for a password the server ignores. */
  const url = (role: string) => {
    const own = new URL(target);
    own.pathname = '/' + name;
    own.username = role;
    own.password = 'synthetic-local-trust-only';
    return own.toString();
  };
  const clients: ReturnType<typeof postgres>[] = [];
  const connect = (role: string) => {
    const sql = postgres(url(role), { max: 1, onnotice: () => undefined });
    clients.push(sql);
    return sql;
  };
  const owner = connect(target.username);
  const exec = (sql: string) => owner.unsafe(sql, [], { prepare: false });
  await installSchoolSchemaV1({ exec });
  return {
    owner,
    exec,
    url,
    connect,
    close: async () => {
      for (const sql of clients) await sql.end({ timeout: 2 });
      await cluster.unsafe('DROP DATABASE ' + name);
      await cluster.end({ timeout: 2 });
    },
  };
}
