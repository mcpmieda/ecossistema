import postgres from 'postgres';
import { portalTestDatabaseUrlV1 } from '../support/postgres-target-v1';

/** The applications' roles are of the server, not of each suite's database: made once, as in
 * production, before any suite, so none depends on which one ran first. */
export default async function setup() {
  const target = portalTestDatabaseUrlV1('The Portal tests require disposable local PostgreSQL.');
  const server = postgres(target.toString(), { max: 1, onnotice: () => undefined });
  await server.unsafe(`DO $$ DECLARE name text; BEGIN
      FOREACH name IN ARRAY ARRAY['gradebook_app','student_portal_app','anon','authenticated','service_role'] LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname=name) THEN
          EXECUTE format('CREATE ROLE %I',name);
        END IF;
      END LOOP;
    END $$;
    ALTER ROLE student_portal_app LOGIN NOINHERIT; ALTER ROLE service_role BYPASSRLS;
    ALTER ROLE gradebook_app LOGIN; ALTER ROLE anon LOGIN; ALTER ROLE authenticated LOGIN;`);
  await server.end({ timeout: 2 });
}
